// layout.tsx
import type { Metadata, Viewport } from 'next';
import React from 'react';
import ClientLayout from './ClientLayout';
import './_utils/s3Utils';
import './globals.css';
import { SUBTITLE, TITLE_LOWER } from './_utils/commonStrings';
import { barlow, lorcanaGlyphsFont } from './fonts';

/** Ensures CSS pixels match device width; required for readable tap targets on phones */
export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

export const metadata: Metadata = {
    title: {
        default: TITLE_LOWER,
        template: `%s | ${TITLE_LOWER}`,
    },
    description: SUBTITLE,
    applicationName: TITLE_LOWER,
    metadataBase: new URL('https://illumineers-arena.ink'),
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: TITLE_LOWER,
        description: SUBTITLE,
        siteName: TITLE_LOWER,
        type: 'website',
        url: '/',
    },
    twitter: {
        card: 'summary_large_image',
        title: TITLE_LOWER,
        description: SUBTITLE,
    },
    robots: {
        index: true,
        follow: true,
    },
    icons: {
        icon: '/favicon.ico',
        apple: '/apple-icon.png',
    },
    manifest: '/site.webmanifest',
    other: {
        'google-signin-client_id': process.env.GOOGLE_CLIENT_ID!,
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en"
            data-scroll-behavior="smooth"
            className={`dark ${barlow.variable} ${lorcanaGlyphsFont.variable} font-barlow`}
        >
            <head>
                <script src="https://apis.google.com/js/platform.js" async defer></script>
            </head>
            <body>
                <ClientLayout>{children}</ClientLayout>
            </body>
        </html>
    );
}