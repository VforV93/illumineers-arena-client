'use client';

import * as React from 'react';

/** Keep in sync with server `ALLOWED_CUSTOM_SIX_KEYS` */
export const CUSTOM_SIX_KEYS = ['star', 'crown'] as const;

export type CustomSixKey = (typeof CUSTOM_SIX_KEYS)[number];

export function isCustomSixKey(v: string | undefined | null): v is CustomSixKey {
    return v != null && (CUSTOM_SIX_KEYS as readonly string[]).includes(v);
}

const StarSix = (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
        <path d="M12 2l2.2 7.2h7.6l-6.1 4.7 2.3 7.1L12 16.4 5.9 20.9l2.3-7.1L2.1 9.3h7.6z" />
    </svg>
);

const CrownSix = (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
        <path d="M2 17l2-8 5 3 5-8 5 8 5-3 2 8H2zm2 2h16v2H4v-2z" />
    </svg>
);

export const CUSTOM_SIX_GLYPHS: Record<CustomSixKey, React.ReactNode> = {
    star: StarSix,
    crown: CrownSix,
};
