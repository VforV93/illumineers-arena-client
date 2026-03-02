// ClientLayout.tsx
'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { GameProvider } from '@/app/_contexts/Game.context';
import { ThemeContextProvider } from '@/app/_contexts/Theme.context';
import AuthGuard from '@/app/_components/Auth/AuthGuard';
import TermsGuard from '@/app/_components/Terms/TermsGuard';
import Footer from '@/app/_components/_sharedcomponents/Footer/Footer';

const ClientProviders = dynamic(
    () => import('@/app/_components/ClientProviders/ClientProviders'),
    { ssr: false }
);

const Navbar = dynamic(() => import('./Navigation/NavBar'), { ssr: false });

const PAGES_WITHOUT_SHELL = ['/GameBoard', '/lobby', '/quickGame', '/auth'];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const pagesWithWebsocket = ['/GameBoard', '/lobby', '/quickGame'];
    const isPageWithWebsocket = pagesWithWebsocket.includes(path);
    const isGameBoard = path === '/GameBoard';
    const hideShell = PAGES_WITHOUT_SHELL.includes(path);

    const shell = (
        <div
            className={
                isGameBoard
                    ? 'flex min-h-[100dvh] flex-col overflow-hidden'
                    : 'flex min-h-screen flex-col'
            }
        >
            {!hideShell && <Navbar />}
            <main className="flex-1 flex flex-col min-h-0">{children}</main>
            {!hideShell && <Footer />}
        </div>
    );

    const content = isPageWithWebsocket ? (
        <GameProvider>{shell}</GameProvider>
    ) : (
        shell
    );

    return (
        <ClientProviders>
            <AuthGuard>
                <TermsGuard>
                    {isGameBoard ? (
                        <ThemeContextProvider>{content}</ThemeContextProvider>
                    ) : (
                        content
                    )}
                </TermsGuard>
            </AuthGuard>
        </ClientProviders>
    );
}