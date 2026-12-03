'use client';

import { useEffect, useRef, useState } from 'react';
import { cities, weatherPoint, WeatherPoint } from '@/domain/home/weatherLocation';

export interface SelectedLocation extends WeatherPoint {
    name: string;
}

export default function WeatherLocationPicker({ location, onSelect }: {
    location: SelectedLocation;
    onSelect: (value: SelectedLocation) => void;
}) {
    const latest = useRef(0);
    const [locating, setLocating] = useState(false);
    const [message, setMessage] = useState('');
    useEffect(() => () => { latest.current++; }, []);

    function locate() {
        if (!navigator.geolocation || !window.isSecureContext) {
            setMessage('현재 위치를 사용할 수 없어요. 지역을 선택해 주세요.');
            return;
        }
        const request = ++latest.current;
        setMessage('');
        setLocating(true);
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            if (request !== latest.current) return;
            setLocating(false);
            const point = weatherPoint(coords.latitude, coords.longitude);
            if (point) onSelect({ ...point, name: '내 주변' });
            else setMessage('위치를 확인할 수 없어요. 지역을 선택해 주세요.');
        }, error => {
            if (request !== latest.current) return;
            setLocating(false);
            setMessage(error.code === 1 ? '위치 권한이 꺼져 있어요. 지역을 선택해 주세요.' :
                '현재 위치를 확인할 수 없어요. 지역을 선택해 주세요.');
        }, { enableHighAccuracy: false, maximumAge: 300_000, timeout: 10_000 });
    }

    return <>
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-200">
            <button type="button" disabled={locating} onClick={locate} className="rounded-full border border-slate-500 px-3 py-1">
                {locating ? '위치 확인 중…' : '내 주변 날씨'}
            </button>
            <label className="flex items-center gap-2">지역 선택
                <select value={location.name} className="rounded-lg bg-slate-800 px-2 py-1 text-white"
                    onChange={event => {
                        const city = cities.find(item => item.name === event.target.value);
                        if (!city) return;
                        latest.current++;
                        setLocating(false);
                        setMessage('');
                        onSelect(city);
                    }}>
                    {location.name === '내 주변' && <option>내 주변</option>}
                    {cities.map(city => <option key={city.name}>{city.name}</option>)}
                </select>
            </label>
        </div>
        <p role="status" className="text-sm text-slate-300">{message}</p>
    </>;
}
