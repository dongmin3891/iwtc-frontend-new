import { readRecommendation } from '@/domain/home/weather';
import PlayGame from './PlayGame';

interface PageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ pick?: string | string[] }>;
}

export default async function PlayGamePage({ params, searchParams }: PageProps) {
    const [{ id }, { pick }] = await Promise.all([params, searchParams]);
    return <PlayGame id={id} recommendation={readRecommendation(Number(id), pick)} />;
}
