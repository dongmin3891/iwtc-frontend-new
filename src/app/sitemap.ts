import { SITE_URL, worldCupPath } from '@/lib/seo';
import { worldCupAllList } from '@/services/PublicWorldCupService';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const pageSize = 100;
    const firstPage = await worldCupAllList(0, pageSize, 'id');
    const urls = new Set<string>([SITE_URL + '/', SITE_URL + '/updates']);

    for (let index = 0; index < firstPage.totalPage; index++) {
        const page = index === 0 ? firstPage : await worldCupAllList(index, pageSize, 'id');
        for (const { worldCupId } of page.list) {
            if (Number.isSafeInteger(worldCupId) && worldCupId > 0) {
                urls.add(SITE_URL + worldCupPath(worldCupId));
            }
        }
    }
    return Array.from(urls, (url) => ({ url }));
}
