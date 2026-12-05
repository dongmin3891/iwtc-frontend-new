'use client';

import Link from 'next/link';
import Image from 'next/image';
import { CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { homePicks, CurrentWeather, isCurrentObservation, weatherLabel, withRecommendation } from '@/domain/home/weather';
import MediaAttribution from '@/components/game/MediaAttribution';
import { useQueryGetWorldCupGameResultRankList } from '@/services/WorldCupService';
import { defaultCity, WeatherPoint } from '@/domain/home/weatherLocation';
import WeatherLocationPicker, { SelectedLocation } from './WeatherLocationPicker';
import { moonAt, litMoonPath } from '@/domain/home/moon';
import styles from './weather.module.css';

function CloudBank({ sky }: { sky: CurrentWeather['sky'] }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const bank = ref.current;
        if (!bank) return;
        let frame = 0;
        const paint = () => {
            frame = 0;
            const height = bank.clientHeight;
            if (height > 0) {
                // Wrap at one row so the next identical row takes over seamlessly.
                const offset = (Math.max(0, window.scrollY) * .25) % height;
                bank.style.transform = `translateY(${-offset}px)`;
            }
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(paint);
        };
        paint();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, []);

    return (
        <div className={styles.cloudBank} ref={ref}>
            {[0, 1].map(row => (
                <div className={styles.cloudRow} key={row}>
                    <span /><span />
                    {sky !== 'few' && <span />}
                </div>
            ))}
        </div>
    );
}

function Atmosphere({ weather }: { weather: CurrentWeather }) {
    const { precipitation, heavy } = weather;
    const count = precipitation === 'dry' ? 0 : heavy ? 88 : 50;
    return createPortal(
        <div className={styles.layer} aria-hidden="true" data-night={!weather.day} data-wind={weather.windy}
            data-sky={weather.sky} data-fog={weather.fog} data-storm={weather.storm}>
            {weather.sky !== 'clear' && <CloudBank sky={weather.sky} />}
            {Array.from({ length: count }, (_, i) => {
                const snow = precipitation === 'snow' || (precipitation === 'mixed' && i % 2 === 0);
                const duration = snow ? 8 + i % 9 : 0.7 + (i % 9) / 10;
                const style = {
                    left: `${(i * 61.803) % 104}%`, '--size': `${2 + i % 4}px`,
                    '--duration': `${duration}s`, '--delay': `${-duration * ((i * .38197) % 1)}s`,
                } as CSSProperties;
                return <i key={i} className={snow ? styles.snow : styles.rain} style={style} />;
            })}
        </div>, document.body
    );
}

async function fetchCurrentWeather(point: WeatherPoint, signal?: AbortSignal) {
    const params = new URLSearchParams({ lat: String(point.latitude), lon: String(point.longitude) });
    const response = await fetch(`/api/weather?${params}`, { signal });
    if (!response.ok) throw new Error('Weather unavailable');
    const weather = await response.json() as (CurrentWeather & { utcOffsetSeconds: number }) | null;
    // A previous release or browser cache may still respond with 200 and null.
    if (!weather || !isCurrentObservation(weather.time, Date.now())) throw new Error('Weather unavailable');
    return weather;
}

function RecommendedGame({ picks }: { picks: ReturnType<typeof homePicks> }) {
    const [index, setIndex] = useState(0);
    const pick = picks[index % picks.length];
    const { data } = useQueryGetWorldCupGameResultRankList(pick.id);
    const photos = data?.data?.filter(row => row.mediaFile?.mediaData?.startsWith('https://media.iwtc.ddongmy.com/iwtc/')).slice(0, 2) ?? [];
    return (
        <div>
            <h2 className="text-balance text-2xl font-bold text-white sm:text-3xl">{pick.question}</h2>
            <div className="mt-3 grid max-w-lg sm:mt-4 grid-cols-2 gap-3">
                {photos.map(({ contentsId, contentsName, mediaFile }) => mediaFile && (
                    <figure key={contentsId}>
                        <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-slate-800">
                            <Image src={mediaFile.mediaData} alt={contentsName} fill sizes="(max-width: 640px) 45vw, 245px" className="object-cover" />
                            <MediaAttribution {...mediaFile} />
                        </div>
                        <figcaption className="mt-1 text-sm text-slate-200">{contentsName}</figcaption>
                    </figure>
                ))}
            </div>
            <div className="mt-4 flex items-center gap-5 text-sm font-semibold text-white">
                <Link href={withRecommendation(`/play-game/${pick.id}`, pick)} className="rounded-full bg-white px-4 py-2 text-slate-950">월드컵 시작</Link>
                <button type="button" onClick={() => setIndex(index + 1)}>다른 주제 보기</button>
            </div>
        </div>
    );
}

export default function HomeWeather({ children }: { children: ReactNode }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [location, setLocation] = useState<SelectedLocation>(defaultCity);
    const { data, dataUpdatedAt, errorUpdatedAt } = useQuery(
        ['weather', location.latitude, location.longitude], ({ signal }) => fetchCurrentWeather(location, signal), {
        staleTime: 60_000, refetchInterval: 600_000, retry: 1,
    });
    const [enabled, setEnabled] = useState(true);
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        const tick = () => setNow(Date.now());
        tick();
        const timer = window.setInterval(tick, 60_000);
        document.addEventListener('visibilitychange', tick);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', tick);
        };
    }, []);
    const moon = now !== null ? moonAt(new Date(now), location) : null;
    const updated = Math.max(dataUpdatedAt, errorUpdatedAt);
    // Wait for a client observation so server and hydration output stay identical.
    const fallbackOffset = location.nearby ? -new Date(updated).getTimezoneOffset() * 60 : 9 * 3600;
    const offset = data && Number.isFinite(data.utcOffsetSeconds) ? data.utcOffsetSeconds : fallbackOffset;
    const hour = new Date(updated + offset * 1000).getUTCHours();
    const weather = data && isCurrentObservation(data.time, Math.max(now ?? 0, updated)) ? data : null;
    const picks = homePicks(weather, hour);
    const label = weather && weatherLabel(weather);
    const period = weather?.day ? '낮' : '밤';
    const showNightSky = weather && !weather.day && weather.precipitation === 'dry' &&
        !weather.storm && !weather.fog && weather.sky !== 'overcast';

    const clearNight = showNightSky && weather?.sky === 'clear';
    const visibleMoon = moon && moon.aboveHorizon && moon.fraction >= 0.001;
    return (
        <>
            {enabled && showNightSky && <div aria-hidden="true" className={styles.nightSky} data-sky={weather.sky} data-clear-night={clearNight || undefined} data-moon-up={Boolean(visibleMoon)}>
                {moon && visibleMoon && <svg className={styles.moon} viewBox="0 0 100 100" focusable="false">
                    <path fill="#f2ecd5" d={litMoonPath(moon.fraction)} transform={`rotate(${moon.rotation} 50 50)`} />
                </svg>}
                <span className={styles.stars} />
            </div>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p aria-live="polite" className="text-sm font-semibold leading-6 text-slate-100">
                    {location.name} · {weather
                        ? <>{label === '맑음' ? `맑은 ${period}` : `${period} · ${label}`} · {weather.temperature}°C</>
                        : updated ? '날씨를 불러올 수 없어요' : '날씨 확인 중…'}
                    {moon && <span className="inline-flex items-center gap-1 whitespace-nowrap align-middle">
                        <span aria-hidden="true" className="mx-0.5">·</span>
                        <svg aria-hidden="true" width="18" height="18" viewBox="-3 -3 106 106">
                            <circle cx="50" cy="50" r="49" fill="#344158" stroke="#8995aa" strokeWidth="3" />
                            <path fill="#fff2cc" d={litMoonPath(moon.fraction)} transform={`rotate(${moon.rotation} 50 50)`} />
                        </svg>
                        {moon.label}{!moon.aboveHorizon && ' (지평선 아래)'}
                    </span>}
                </p>
                <button type="button" aria-expanded={settingsOpen} aria-controls="weather-settings"
                    className="py-2 text-xs font-medium text-slate-300 underline underline-offset-4 hover:text-white"
                    onClick={() => setSettingsOpen(!settingsOpen)}>지역 변경</button>
            </div>
            <div id="weather-settings" hidden={!settingsOpen} className="mt-2 w-fit max-w-full rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3">
                <WeatherLocationPicker location={location} onSelect={setLocation} />
                {weather && <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <button type="button" aria-pressed={enabled} aria-label="날씨 효과 표시"
                        className="underline underline-offset-4" onClick={() => setEnabled(!enabled)}>
                        효과 {enabled ? '끄기' : '켜기'}
                    </button>
                    <a href="https://open-meteo.com/" className="underline underline-offset-4">Open-Meteo</a>
                </div>}
            </div>
            {weather && enabled && !clearNight && <Atmosphere weather={weather} />}
            {children}
            {updated > 0 && <div className="mt-6 sm:mt-8">
                <RecommendedGame key={picks.map(pick => pick.key).join('-')} picks={picks} />
            </div>}
        </>
    );
}
