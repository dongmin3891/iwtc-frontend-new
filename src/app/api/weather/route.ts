import { readWeather } from '@/domain/home/weather';

const url = new URL('https://api.open-meteo.com/v1/forecast');
url.search = new URLSearchParams({
    latitude: '37.5665', longitude: '126.9780', timeformat: 'unixtime',
    current: 'temperature_2m,is_day,weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m',
}).toString();

export async function GET() {
    try {
        const response = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(15000) });
        if (response.ok) {
            const payload = await response.json();
            const weather = readWeather(payload?.current ?? {}, Date.now());
            if (weather) return Response.json(weather, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
        }
    } catch {
        // The home and its time-based recommendations also work without weather.
    }
    return Response.json(null, { headers: { 'Cache-Control': 'public, max-age=30' } });
}
