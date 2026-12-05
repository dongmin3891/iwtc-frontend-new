import { unstable_cache } from 'next/cache';
import { isCurrentObservation, readWeather } from '@/domain/home/weather';
import { pointFromQuery } from '@/domain/home/weatherLocation';

function providerError(reason: string, status?: number) {
    console.warn('[weather] Open-Meteo lookup failed', { reason, status });
    return new Error(reason);
}

const loadWeather = unstable_cache(async (latitude: number, longitude: number) => {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
        latitude: String(latitude), longitude: String(longitude),
        timeformat: 'unixtime', timezone: 'auto',
        current: 'temperature_2m,is_day,weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m',
    }).toString();
    const signal = AbortSignal.timeout(15_000);
    let response: Response;
    try {
        response = await fetch(url, { cache: 'no-store', signal });
    } catch {
        throw providerError(signal.aborted ? 'timeout' : 'network_error');
    }
    if (!response.ok) throw providerError('upstream_http', response.status);

    let payload;
    try {
        payload = await response.json();
    } catch (error) {
        if (signal.aborted) throw providerError('timeout');
        throw providerError(error instanceof SyntaxError ? 'invalid_json' : 'network_error');
    }

    const now = Date.now();
    const time = payload?.current?.time;
    if (typeof time === 'number' && !isCurrentObservation(time, now)) {
        throw providerError('observation_outside_time_window');
    }
    const weather = readWeather(payload?.current ?? {}, now);
    if (!weather) throw providerError('invalid_observation');
    return { ...weather, utcOffsetSeconds: payload.utc_offset_seconds };
}, ['open-meteo-current-v2'], { revalidate: 600 });

export async function GET(request: Request) {
    const point = pointFromQuery(new URL(request.url).searchParams);
    if (!point) return Response.json({ error: 'Invalid location' }, { status: 400 });

    try {
        const weather = await loadWeather(point.latitude, point.longitude);
        if (isCurrentObservation(weather.time, Date.now())) {
            return Response.json(weather, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
        }
        console.warn('[weather] Cached observation expired');
    } catch {
        // The provider failure was logged where it occurred, including background refreshes.
    }
    return Response.json(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
