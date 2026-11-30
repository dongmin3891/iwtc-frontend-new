import { BASE_URL } from '@/consts';
import type { WorldCupDetailResponse } from '@/interfaces/models/world-cup/WcGameData';
import { publicPageMetadata, worldCupPath } from '@/lib/seo';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import WorldCupDetail from './WorldCupDetail';

type PageProps = { params: Promise<{ id: string }> };

const getDetail = cache(async (id: string): Promise<WorldCupDetailResponse> => {
    const worldCupId = Number(id);
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(worldCupId) || worldCupId < 1) notFound();

    if (id !== String(worldCupId)) permanentRedirect(worldCupPath(worldCupId));

    const response = await fetch(new URL(`api/world-cups/${worldCupId}`, BASE_URL), {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
    });
    if ([403, 404, 410].includes(response.status)) notFound();
    if (!response.ok) throw new Error(`World cup detail request failed (${response.status})`);

    const detail = (await response.json()) as WorldCupDetailResponse;
    if (detail.data?.worldCupId !== worldCupId || !detail.data.title) {
        throw new Error('Invalid public world cup detail response');
    }
    return detail;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { data } = await getDetail((await params).id);
    return publicPageMetadata(
        worldCupPath(data.worldCupId),
        `${data.title} | IWTC`,
        data.description?.trim() || `${data.title}에서 마음에 드는 후보를 골라 우승자를 정해 보세요.`
    );
}

export default async function WorldCupDetailPage({ params }: PageProps) {
    const detail = await getDetail((await params).id);
    return <WorldCupDetail key={detail.data.worldCupId} initialDetail={detail} />;
}
