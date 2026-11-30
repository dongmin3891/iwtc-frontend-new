import '../styles/globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import QueryProvider from '@/providers/QueryProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import Header from '@/components/common/Header';
import PexelsCreditFooter from '@/components/common/PexelsCreditFooter';
import PopupProvider from '@/providers/PopupProvider';
import { SITE_URL } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: 'IWTC | 이상형 월드컵',
    description: '다양한 후보를 비교하고 우승자를 선택하는 이상형 월드컵',
    icons: {
        icon: '/images/favicon.ico',
    },
};

// 이전 버전의 _app 파일의 역할을 대신함
const RootLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <>
            <html lang="ko">
                <body className={inter.className} suppressHydrationWarning={true}>
                    <QueryProvider>
                        <AuthProvider>
                            <PopupProvider>
                                <Header />
                                {children}
                                <PexelsCreditFooter />
                            </PopupProvider>
                        </AuthProvider>
                    </QueryProvider>
                </body>
                <Script
                    type="module"
                    src="https://static.cloudflareinsights.com/beacon.min.js"
                    data-cf-beacon='{"token":"a38a5d4a2e3e48b2996cc18b80b500cb"}'
                />
            </html>
        </>
    );
};

export default RootLayout;
