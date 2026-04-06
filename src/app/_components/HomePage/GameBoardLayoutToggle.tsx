'use client';

import React, { useEffect, useState } from 'react';
import { Switch } from '@/app/_components/ui/switch';
import { GAME_BOARD_LAYOUT_KEY, type GameBoardLayoutPreference } from '@/app/_constants/constants';
import { cn } from '@/lib/utils';

const STORAGE_VALUE_OLD = 'old';
const STORAGE_VALUE_NEW = 'new';

export function GameBoardLayoutToggle({ className }: { className?: string }) {
    const [preference, setPreference] = useState<GameBoardLayoutPreference>('new');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem(GAME_BOARD_LAYOUT_KEY);
        if (stored === STORAGE_VALUE_OLD || stored === STORAGE_VALUE_NEW) {
            setPreference(stored);
        }
        setMounted(true);
    }, []);

    const handleCheckedChange = (checked: boolean) => {
        const next: GameBoardLayoutPreference = checked ? 'old' : 'new';
        setPreference(next);
        localStorage.setItem(GAME_BOARD_LAYOUT_KEY, next);
    };

    if (!mounted) {
        return (
            <div className={cn('flex items-center gap-2 text-white/80', className)} aria-hidden>
                <span className="text-sm">Game layout:</span>
                <span className="text-sm tabular-nums">New</span>
                <Switch checked={false} disabled className="opacity-70" />
                <span className="text-sm tabular-nums">Old</span>
            </div>
        );
    }

    return (
        <div
            className={cn('flex items-center gap-2 text-white/80', className)}
            role="group"
            aria-label="Choose game board layout"
        >
            <span className="text-sm font-medium">Game layout:</span>
            <span
                className={cn(
                    'text-sm tabular-nums transition-opacity',
                    preference === 'new' ? 'text-white font-semibold' : 'opacity-60'
                )}
            >
                New
            </span>
            <Switch
                checked={preference === 'old'}
                onCheckedChange={handleCheckedChange}
                aria-label="Use old game board layout when checked"
            />
            <span
                className={cn(
                    'text-sm tabular-nums transition-opacity',
                    preference === 'old' ? 'text-white font-semibold' : 'opacity-60'
                )}
            >
                Old
            </span>
        </div>
    );
}
