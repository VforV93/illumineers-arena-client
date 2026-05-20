'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useUser } from '@/app/_contexts/User.context';
import FavoriteDeckSelector from '@/app/_components/_sharedcomponents/FavoriteDeckSelector/FavoriteDeckSelector';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import { cn } from '@/lib/utils';

export interface IMorphMatchupPanelProps {
    savedDecks: StoredDeck[];
    favouriteDeck: string;
    setFavouriteDeck: (deckId: string) => void;
    botFavouriteDeck: string;
    setBotFavouriteDeck: (deckId: string) => void;
    className?: string;
}

export function formatInkPairLabel(colors: string[]): string {
    if (!colors.length) return '';
    return colors.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(' / ');
}

const CUSTOM_MATCHUP_RISK_MESSAGE =
    'Custom matchup has a higher risk of bugs than the standard bot opponents. You may see odd behavior or get stuck in the game.';

export const MorphMatchupPanel: React.FC<IMorphMatchupPanelProps> = ({
    savedDecks,
    favouriteDeck,
    setFavouriteDeck,
    botFavouriteDeck,
    setBotFavouriteDeck,
    className,
}) => {
    const { user } = useUser();
    const [hoverOpen, setHoverOpen] = useState(false);
    const [pinOpen, setPinOpen] = useState(false);
    const visible = hoverOpen || pinOpen;
    const clusterRef = useRef<HTMLDivElement>(null);

    const closePinned = useCallback(() => setPinOpen(false), []);

    useEffect(() => {
        if (!pinOpen) return;
        const onDocPointerDown = (e: PointerEvent) => {
            const el = clusterRef.current;
            if (el && !el.contains(e.target as Node)) {
                closePinned();
            }
        };
        document.addEventListener('pointerdown', onDocPointerDown);
        return () => document.removeEventListener('pointerdown', onDocPointerDown);
    }, [pinOpen, closePinned]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn('relative rounded-lg border border-border border-t-[3px] bg-muted/20 p-2 md:p-4', className)}
            style={{ borderTopColor: roles_colors[Role.Bot] }}
        >
            <div
                ref={clusterRef}
                className="absolute right-3 top-3 z-20 flex max-w-[min(18rem,calc(100vw-2rem))] flex-col items-end gap-1"
                onMouseEnter={() => setHoverOpen(true)}
                onMouseLeave={() => setHoverOpen(false)}
            >
                <button
                    type="button"
                    className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-700 transition-colors hover:bg-amber-500/15 dark:text-amber-400',
                        visible && 'ring-2 ring-amber-500/30'
                    )}
                    aria-expanded={visible}
                    aria-label="Custom matchup — higher bug risk"
                    title={CUSTOM_MATCHUP_RISK_MESSAGE}
                    onClick={() => setPinOpen((p) => !p)}
                >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
                </button>
                {visible ? (
                    <div
                        role="note"
                        className={cn(
                            'w-full rounded-md border border-amber-500/35 bg-background/95 px-3 py-2.5 text-xs leading-snug text-muted-foreground shadow-md backdrop-blur-sm',
                            'dark:border-amber-400/30 dark:bg-background/98'
                        )}
                    >
                        {CUSTOM_MATCHUP_RISK_MESSAGE}
                    </div>
                ) : null}
            </div>

            <div className="space-y-1 pb-3 pr-10">
                <h3 className="text-sm font-semibold text-foreground">Custom matchup</h3>
                <p className="text-xs text-muted-foreground">Pick a deck for each side.</p>
            </div>

            <div className="flex flex-col gap-4">
                {/* You — name row, then deck */}
                <div className="flex min-w-0 flex-col gap-3">
                    <div className="flex min-w-0 flex-row flex-wrap items-baseline gap-2">
                        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            You
                        </span>
                        <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                            {user?.username?.trim() || 'Player'}
                        </span>
                    </div>
                    <div className="min-w-0 w-full">
                        <FavoriteDeckSelector
                            savedDecks={savedDecks}
                            favouriteDeck={favouriteDeck}
                            setFavouriteDeck={setFavouriteDeck}
                            placeholder="Select your deck"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2" aria-hidden>
                    <div className="h-px flex-1 bg-border" />
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        vs
                    </span>
                    <div className="h-px flex-1 bg-border" />
                </div>

                {/* Opponent — name row, then deck */}
                <div className="flex min-w-0 flex-col gap-3">
                    <span className="truncate text-sm font-semibold text-foreground">Morph</span>
                    <div className="min-w-0 w-full">
                        <FavoriteDeckSelector
                            savedDecks={savedDecks}
                            favouriteDeck={botFavouriteDeck}
                            setFavouriteDeck={setBotFavouriteDeck}
                            placeholder={"Select Morph's deck"}
                            variant="bot"
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default MorphMatchupPanel;
