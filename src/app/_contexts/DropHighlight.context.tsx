'use client';

import React, { createContext, useContext, useCallback, useState, useMemo } from 'react';

/** Priority for drop zone highlighting. Higher = shown when multiple zones could highlight. */
export const DROP_HIGHLIGHT_PRIORITY = {
    /** Character and location cards inside playzone (specific targets). */
    CARD_IN_PLAY: 2,
    /** Playzone container (generic play area). */
    PLAYZONE: 1,
    /** Other zones (items, inkwell, lore, etc.). */
    OTHER: 0,
} as const;

type Claim = { priority: number; id: string; timestamp: number };

interface DropHighlightContextValue {
    claimHighlight: (priority: number, id: string) => void;
    releaseHighlight: (id: string) => void;
    shouldShowHighlight: (id: string) => boolean;
}

export const DropHighlightContext = createContext<DropHighlightContextValue | undefined>(undefined);

export const DropHighlightProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [claims, setClaims] = useState<Map<string, Claim>>(new Map());

    const claimHighlight = useCallback((priority: number, id: string) => {
        setClaims((prev) => {
            const next = new Map(prev);
            next.set(id, { priority, id, timestamp: Date.now() });
            return next;
        });
    }, []);

    const releaseHighlight = useCallback((id: string) => {
        setClaims((prev) => {
            const next = new Map(prev);
            next.delete(id);
            return next;
        });
    }, []);

    const winnerId = useMemo(() => {
        const entries = Array.from(claims.values());
        if (entries.length === 0) return null;
        return entries.reduce<Claim | null>((best, curr) => {
            if (!best) return curr;
            if (curr.priority > best.priority) return curr;
            if (curr.priority < best.priority) return best;
            return curr.timestamp > best.timestamp ? curr : best;
        }, null)?.id ?? null;
    }, [claims]);

    const shouldShowHighlight = useCallback(
        (id: string) => winnerId === id,
        [winnerId]
    );

    const value = useMemo(
        () => ({ claimHighlight, releaseHighlight, shouldShowHighlight }),
        [claimHighlight, releaseHighlight, shouldShowHighlight]
    );

    return (
        <DropHighlightContext.Provider value={value}>
            {children}
        </DropHighlightContext.Provider>
    );
};

export const useDropHighlight = (): DropHighlightContextValue | null => {
    return useContext(DropHighlightContext) ?? null;
};
