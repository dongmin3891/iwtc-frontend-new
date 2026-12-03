import { readRecommendation } from '@/domain/home/weather';
import PlayClear from './PlayClear';

interface PageProps {
    params: Promise<{ id: string[] }>;
    searchParams: Promise<{ pick?: string | string[] }>;
}

export default async function PlayClearPage({ params, searchParams }: PageProps) {
    const [{ id }, { pick }] = await Promise.all([params, searchParams]);
    return <PlayClear id={id} recommendation={readRecommendation(Number(id[0]), pick)} />;
}
