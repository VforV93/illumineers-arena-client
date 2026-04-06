import React from 'react';
import Footer from '@/app/_components/_sharedcomponents/Footer/Footer';

/**
 * Wraps a story with the app shell: placeholder header + main content + real Footer.
 * Use for page stories so the preview shows Navbar area and Footer like in the app.
 */
export function withPageLayout(Story: React.ComponentType) {
    return (
        <div className="flex min-h-screen min-h-[100dvh] flex-col">
            <header className="h-14 shrink-0 border-b border-border bg-background/80 backdrop-blur-md flex items-center px-4">
                <span className="text-sm text-muted-foreground">App header (Navbar)</span>
            </header>
            <main className="flex-1 flex flex-col min-h-0">
                <Story />
            </main>
            <Footer />
        </div>
    );
}
