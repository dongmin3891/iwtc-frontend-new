import type { PublicTrafficStats } from './trafficStats';

const visitNumberFormatter = new Intl.NumberFormat('ko-KR');

export function TrafficSummaryView({ trafficStats }: { trafficStats?: PublicTrafficStats }) {
    if (trafficStats?.status === 'unavailable') {
        return <div className="h-[142px]" aria-hidden="true" />;
    }

    if (!trafficStats) {
        return (
            <div
                className="grid h-[142px] grid-cols-3 gap-3 rounded-3xl border border-white/10 bg-white/[0.06] p-4"
                aria-label="방문 통계를 불러오는 중입니다"
            >
                <span className="animate-pulse rounded-2xl bg-white/10" />
                <span className="animate-pulse rounded-2xl bg-white/10" />
                <span className="animate-pulse rounded-2xl bg-white/10" />
            </div>
        );
    }

    return (
        <div
            className="h-[142px] rounded-3xl border border-white/15 bg-white/[0.08] px-4 py-4 shadow-lg shadow-black/10 backdrop-blur"
            aria-live="polite"
        >
            <dl className="grid grid-cols-3 gap-2">
                <div className="min-w-0">
                    <dt className="text-[11px] font-semibold text-slate-400 sm:text-xs">오늘 방문</dt>
                    <dd className="mt-1 text-lg font-black tabular-nums tracking-tight text-white sm:text-xl">
                        {visitNumberFormatter.format(trafficStats.todayVisits)}
                    </dd>
                </div>
                <div className="min-w-0">
                    <dt className="text-[11px] font-semibold text-slate-400 sm:text-xs">최근 30일 방문</dt>
                    <dd className="mt-1 text-lg font-black tabular-nums tracking-tight text-white sm:text-xl">
                        {visitNumberFormatter.format(trafficStats.lastThirtyDaysVisits)}
                    </dd>
                </div>
                <div className="min-w-0">
                    <dt className="text-[11px] font-semibold text-slate-400 sm:text-xs">누적 방문</dt>
                    <dd className="mt-1 text-lg font-black tabular-nums tracking-tight text-white sm:text-xl">
                        {trafficStats.totalVisits === null ? (
                            <span aria-label="누적 방문 통계 일시적으로 확인 불가">—</span>
                        ) : (
                            visitNumberFormatter.format(trafficStats.totalVisits)
                        )}
                    </dd>
                </div>
            </dl>
            <p className="mt-2 text-[10px] font-medium leading-4 text-slate-400">
                Cloudflare Web Analytics · 봇 제외 · 한국 시간 기준
            </p>
            {trafficStats.totalSince !== null && (
                <p className="text-[10px] font-medium leading-4 text-slate-500">
                    누적 집계: {trafficStats.totalSince.replaceAll('-', '.')}부터
                </p>
            )}
        </div>
    );
}
