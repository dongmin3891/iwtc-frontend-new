export interface WeatherPoint {
    latitude: number;
    longitude: number;
}

// Store and transmit only a tenth-of-a-degree cell, including for manually chosen cities.
export function weatherPoint(latitude: number, longitude: number): WeatherPoint | null {
    if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
        !Number.isFinite(longitude) || Math.abs(longitude) > 180) return null;

    return { latitude: Math.round(latitude * 10) / 10, longitude: Math.round(longitude * 10) / 10 };
}

export const cities = [
    { name: '서울', latitude: 37.6, longitude: 127 },
    { name: '인천', latitude: 37.5, longitude: 126.7 },
    { name: '수원', latitude: 37.3, longitude: 127 },
    { name: '춘천', latitude: 37.9, longitude: 127.7 },
    { name: '강릉', latitude: 37.8, longitude: 128.9 },
    { name: '대전', latitude: 36.4, longitude: 127.4 },
    { name: '세종', latitude: 36.5, longitude: 127.3 },
    { name: '청주', latitude: 36.6, longitude: 127.5 },
    { name: '천안', latitude: 36.8, longitude: 127.1 },
    { name: '광주', latitude: 35.2, longitude: 126.9 },
    { name: '전주', latitude: 35.8, longitude: 127.1 },
    { name: '목포', latitude: 34.8, longitude: 126.4 },
    { name: '대구', latitude: 35.9, longitude: 128.6 },
    { name: '부산', latitude: 35.2, longitude: 129.1 },
    { name: '울산', latitude: 35.5, longitude: 129.3 },
    { name: '창원', latitude: 35.2, longitude: 128.7 },
    { name: '제주', latitude: 33.5, longitude: 126.5 },
];
export const defaultCity = cities[0];

export function pointFromQuery(params: URLSearchParams): WeatherPoint | null {
    if (!params.has('lat') && !params.has('lon')) return defaultCity;
    const lat = params.get('lat'), lon = params.get('lon');
    if (!lat || !lon || !/^-?\d+(\.\d+)?$/.test(lat) || !/^-?\d+(\.\d+)?$/.test(lon)) return null;
    return weatherPoint(Number(lat), Number(lon));
}
