import { readWeather } from '@/domain/home/weather';

import { pointFromQuery } from '@/domain/home/weatherLocation';

export async function GET(request: Request) {
    const point = pointFromQuery(new URL(request.url).searchParams);
    if (!point) return Response.json({ error: 'Invalid location' }, { status: 400 });

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
        latitude: String(point.latitude), longitude: String(point.longitude),
        timeformat: 'unixtime', timezone: 'auto',
        current: 'temperature_2m,is_day,weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m',
    }).toString();
    try {
        const response = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(15000) });
        if (response.ok) {
            const payload = await response.json();
            const weather = readWeather(payload?.current ?? {}, Date.now());
            if (weather) return Response.json({ ...weather, utcOffsetSeconds: payload.utc_offset_seconds }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
        }
    } catch {
        // The home and its time-based recommendations also work without weather.
    }
    return Response.json(null, { headers: { 'Cache-Control': 'public, max-age=30' } });
}
