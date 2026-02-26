// ClientLayout.tsx
'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { GameProvider } from '@/app/_contexts/Game.context';
import AuthGuard from '@/app/_components/Auth/AuthGuard';
import TermsGuard from '@/app/_components/Terms/TermsGuard';
import Footer from '@/app/_components/_sharedcomponents/Footer/Footer';

const ClientProviders = dynamic(
    () => import('@/app/_components/ClientProviders/ClientProviders'),
    { ssr: false }
);

const Navbar = dynamic(() => import('./Navigation/NavBar'), { ssr: false });

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const pagesWithWebsocket = ['/GameBoard', '/lobby', '/quickGame'];
    const isPageWithWebsocket = pagesWithWebsocket.includes(path);

    const shell = (
        <div className="flex min-h-screen min-h-[100dvh] flex-col">
            <Navbar />
            <main className="flex-1 flex flex-col min-h-0">{children}</main>
            <Footer />
        </div>
    );

    return (
        <>
            <ClientProviders>
                <AuthGuard>
                    <TermsGuard>
                        {isPageWithWebsocket ? (
                            <GameProvider>
                                {shell}
                            </GameProvider>
                        ) : (
                            shell
                        )}
                    </TermsGuard>
                </AuthGuard>
            </ClientProviders>
        </>
    );
}