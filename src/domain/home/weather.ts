export interface CurrentWeather {
    sky: 'clear' | 'few' | 'broken' | 'overcast';
    precipitation: 'dry' | 'rain' | 'snow' | 'mixed';
    storm: boolean;
    fog: boolean;
    heavy: boolean;
    windy: boolean;
    day: boolean;
    temperature: number;
    time: number;
}

export function isCurrentObservation(seconds: number, now: number) {
    const timestamp = seconds * 1000;
    return timestamp >= now - 60 * 60_000 && timestamp <= now + 15 * 60_000;
}

export function readWeather(current: Record<string, unknown>, now: number): CurrentWeather | null {
    const { time, weather_code: code, temperature_2m: temperature, is_day: day, cloud_cover: cloud,
        rain, showers, snowfall, wind_speed_10m: wind } = current;
    if (typeof time !== 'number' || !isCurrentObservation(time, now) || typeof code !== 'number' ||
        typeof temperature !== 'number' || !Number.isFinite(temperature) || (day !== 0 && day !== 1) ||
        typeof cloud !== 'number' || cloud < 0 || cloud > 100 ||
        typeof rain !== 'number' || typeof showers !== 'number' || typeof snowfall !== 'number' || typeof wind !== 'number') return null;
    const known = [0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,97,99];
    if (!known.includes(code)) return null;
    const storm = code >= 95;
    const liquid = rain + showers > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
    const snowy = snowfall > 0 || (code >= 71 && code <= 77) || code === 85 || code === 86;
    const precipitation = snowy ? (liquid ? 'mixed' : 'snow') : (liquid ? 'rain' : 'dry');
    const sky = cloud >= 90 ? 'overcast' : cloud >= 50 ? 'broken' : cloud >= 10 ? 'few' : 'clear';
    return { sky, precipitation, storm, fog: code === 45 || code === 48, day: day === 1,
        windy: wind >= 20, heavy: [55,65,67,75,82,86,97,99].includes(code),
        temperature: Math.round(temperature), time };
}

const skyNames = { clear: '맑음', few: '구름 조금', broken: '구름 많음', overcast: '흐림' };
const precipitationNames = { dry: '', rain: '비', snow: '눈', mixed: '진눈깨비' };

export function weatherLabel(w: CurrentWeather) {
    const sky = w.fog ? '안개' : skyNames[w.sky];
    return [sky, precipitationNames[w.precipitation], w.storm ? '천둥번개' : ''].filter(Boolean).join(' · ');
}

const picks = {
    garden: { id: 132, question: '오늘 어느 온실을 한 바퀴 걷고 싶어?' },
    snowyGarden: { id: 132, question: '눈 오는 지금, 어느 온실을 한 바퀴 걷고 싶어?' },
    records: { id: 130, question: '빗소리 들리는 밤, 어느 장면에 내 최애 음반을 틀어보고 싶어?' },
    steak: { id: 136, question: '오늘 저녁, 스테이크 한 접시를 대접받는다면?' },
    market: { id: 129, question: '시간 가는 줄 모르고 구경할 시장 하나를 고른다면?' },
    castle: { id: 137, question: '성문 하나를 열고 들어가 볼 수 있다면 어디로 갈래?' },
    books: { id: 128, question: '책 한 권 들고 머물고 싶은 자리는?' },
};

type PickKey = keyof typeof picks;

function recommendation(key: PickKey) {
    return { ...picks[key], key };
}

export function readRecommendation(id: number, key?: string | string[]) {
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(picks, key)) return undefined;
    const pick = recommendation(key as PickKey);
    return pick.id === id ? pick : undefined;
}

export function homePicks(w: CurrentWeather | null, hour: number) {
    const dinner = hour >= 17 && hour < 22;
    const options: PickKey[] = [];
    if (w && !w.day && (w.precipitation === 'rain' || w.precipitation === 'mixed')) options.push('records');
    const snowy = w?.precipitation === 'snow' || w?.precipitation === 'mixed';
    if (snowy) options.push('snowyGarden');
    if (dinner) options.push('steak');
    if (w?.sky === 'broken' || w?.sky === 'overcast' || w?.fog) options.push('books');
    options.push('market', 'castle');
    if (!snowy) options.push('garden');
    options.push('books');
    return Array.from(new Set(options)).map(recommendation);
}

export type HomeRecommendation = ReturnType<typeof recommendation>;

export function withRecommendation(path: string, pick?: HomeRecommendation) {
    return pick ? `${path}?pick=${pick.key}` : path;
}
