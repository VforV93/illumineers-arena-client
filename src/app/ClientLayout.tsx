// ClientLayout.tsx
'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { GameProvider } from '@/app/_contexts/Game.context';
import AuthGuard from '@/app/_components/Auth/AuthGuard';
import TermsGuard from '@/app/_components/Terms/TermsGuard';

const ClientProviders = dynamic(
    () => import('@/app/_components/ClientProviders/ClientProviders'),
    { ssr: false }
);

const Navbar = dynamic(() => import('./Navigation/NavBar'), { ssr: false });

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const pagesWithWebsocket = ['/GameBoard', '/lobby', '/quickGame'];
    const isPageWithWebsocket = pagesWithWebsocket.includes(path);
    const isAuthPage = path.startsWith('/auth');

    return (
        <>
            <ClientProviders>
                <AuthGuard>
                    <TermsGuard>
                        {isPageWithWebsocket ? (
                            <GameProvider>
                                {children}
                            </GameProvider>
                        ) : (
                            <>
                                {!isAuthPage && <Navbar />}
                                {children}
                            </>
                        )}
                    </TermsGuard>
                </AuthGuard>
            </ClientProviders>
        </>
    );
}