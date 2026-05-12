'use client';

import * as React from 'react';
import styles from '@/app/_components/ui/Dice/Dice.module.css';

/** Keep in sync with server `ALLOWED_CUSTOM_SIX_KEYS` */
export const CUSTOM_SIX_KEYS = ['lorcana'] as const;

export type CustomSixKey = (typeof CUSTOM_SIX_KEYS)[number];

export function isCustomSixKey(v: string | undefined | null): v is CustomSixKey {
    return v != null && (CUSTOM_SIX_KEYS as readonly string[]).includes(v);
}

const LorcanaLogoSix = <span className={styles.lorcanaLogoMask} aria-hidden />;

export const CUSTOM_SIX_GLYPHS: Record<CustomSixKey, React.ReactNode> = {
    lorcana: LorcanaLogoSix,
};
