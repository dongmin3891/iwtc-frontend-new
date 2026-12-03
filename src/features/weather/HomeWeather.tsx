'use client';

import Link from 'next/link';
import Image from 'next/image';
import { CSSProperties, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { homePicks, SeoulWeather, weatherLabel } from '@/domain/home/weather';
import MediaAttribution from '@/components/game/MediaAttribution';
import { useQueryGetWorldCupGameResultRankList } from '@/services/WorldCupService';
import styles from './weather.module.css';

function Atmosphere({ weather }: { weather: SeoulWeather }) {
    const { precipitation, heavy } = weather;
    const count = precipitation === 'dry' ? 0 : heavy ? 88 : 50;
    return createPortal(
        <div className={styles.layer} aria-hidden="true" data-night={!weather.day} data-wind={weather.windy}
            data-sky={weather.sky} data-fog={weather.fog} data-storm={weather.storm}>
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

async function fetchSeoulWeather({ signal }: { signal?: AbortSignal }) {
    const response = await fetch('/api/weather', { signal });
    if (!response.ok) throw new Error('Weather unavailable');
    return await response.json() as SeoulWeather | null;
}

function RecommendedGame({ picks }: { picks: ReturnType<typeof homePicks> }) {
    const [index, setIndex] = useState(0);
    const pick = picks[index % picks.length];
    const { data } = useQueryGetWorldCupGameResultRankList(pick.id);
    const photos = data?.data?.filter(row => row.mediaFile?.mediaData?.startsWith('https://media.iwtc.ddongmy.com/iwtc/')).slice(0, 2) ?? [];
    return (
        <div>
            <h2 className="mt-3 text-balance text-2xl font-bold text-white sm:text-3xl">{pick.question}</h2>
            <div className="mt-4 grid max-w-lg grid-cols-2 gap-3">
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
                <Link href={`/play-game/${pick.id}`} className="rounded-full bg-white px-4 py-2 text-slate-950">월드컵 시작</Link>
                <button type="button" onClick={() => setIndex(index + 1)}>다른 주제 보기</button>
            </div>
        </div>
    );
}

export default function HomeWeather() {
    const { data, dataUpdatedAt, errorUpdatedAt } = useQuery(['seoul-weather'], fetchSeoulWeather, {
        staleTime: 60_000, refetchInterval: 600_000, retry: 1,
    });
    const [enabled, setEnabled] = useState(true);
    const updated = Math.max(dataUpdatedAt, errorUpdatedAt);
    // Wait for a client observation so server and hydration output stay identical.
    if (!updated) return null;
    const hour = (new Date(updated).getUTCHours() + 9) % 24;
    const weather = data && data.time * 1000 >= updated - 3600_000 ? data : null;
    const picks = homePicks(weather, hour);
    return (
        <div className="mt-6">
            {weather && <>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-200">
                    <span>서울 · {weather.day ? '낮' : '밤'} · {weatherLabel(weather)} · {weather.temperature}°C</span>
                    <button aria-pressed={enabled} aria-label="날씨 효과 표시" onClick={() => setEnabled(!enabled)} type="button" className="underline underline-offset-2">
                        효과 {enabled ? '끄기' : '켜기'}
                    </button>
                    <a href="https://open-meteo.com/" className="text-slate-300 underline">Open-Meteo</a>
                </div>
                {enabled && <Atmosphere weather={weather} />}
            </>}
            <RecommendedGame key={picks.map(pick => pick.id).join('-')} picks={picks} />
        </div>
    );
}
