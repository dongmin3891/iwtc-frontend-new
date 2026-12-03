import HydratedWCList from '@/components/home/HydratedWCList';
import styles from '@/features/weather/weather.module.css';
import HomeWeather from '@/features/weather/HomeWeather';
import TrafficSummary from '@/features/traffic/TrafficSummary';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata(
    '/',
    '이상형 월드컵 | IWTC',
    '음식, 게임, K-POP 등 다양한 주제의 이상형 월드컵을 플레이하고 나만의 우승자를 골라 보세요.'
);

function NightLights() {
    return (
        <div aria-hidden="true" className={styles.nightLights}>
            <span className={styles.aurora} />
            <span className={styles.meteor} />
        </div>
    );
}

const Home = () => {
    return (
        <main className={`${styles.home} pb-24`}>
            <section className="relative isolate overflow-hidden border-b border-slate-200/80 bg-slate-950 clear-night:border-transparent">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_20%,rgba(124,110,255,0.42),transparent_32%),radial-gradient(circle_at_82%_10%,rgba(30,197,255,0.2),transparent_28%)]" />
                <NightLights />
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 pb-8 pt-16 sm:px-8 sm:pt-20 lg:flex-row lg:gap-8 lg:items-end lg:justify-between lg:px-10 lg:py-24">
                    <div className="max-w-3xl">
                        <HomeWeather>
                            <h1 className="mt-6 text-balance text-4xl font-black leading-tight tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                                이상형 월드컵
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                                마음에 드는 주제를 골라 후보를 비교하고 나만의 우승자를 정해 보세요.
                            </p>
                        </HomeWeather>
                    </div>
                    <div className="flex w-full max-w-sm flex-col gap-4 lg:w-80">
                        <a
                            href="#world-cups"
                            className="inline-flex w-fit items-center gap-2 lg:order-last rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-violet-50"
                        >
                            월드컵 둘러보기
                            <span aria-hidden="true">↓</span>
                        </a>
                        <TrafficSummary />
                    </div>
                </div>
            </section>
            <HydratedWCList />
            <NightLights />
        </main>
    );
};
export default Home;
