import type { Metadata } from 'next';

export const SITE_URL = 'https://iwtc.ddongmy.com';
export const worldCupPath = (id: number) => `/world-cups/${id}`;

export const publicPageMetadata = (path: string, title: string, description: string): Metadata => ({
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
        title,
        description,
        url: path,
        siteName: 'IWTC',
        locale: 'ko_KR',
        type: 'website',
        images: [{ url: '/images/metahome.png', width: 800, height: 400, alt: 'IWTC 이상형 월드컵' }],
    },
});
