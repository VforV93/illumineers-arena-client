import { useEffect, useMemo, useState } from 'react';
import type { RadarViewMode } from './MatchupRadarChart';
import type { IColorMatchupRecord } from '@/app/_hooks/data/deckStats.types';
import { totalGames } from './deckStatsUtils';

export interface RadarControls {
    viewModes: Set<RadarViewMode>;
    handleToggleMode: (mode: RadarViewMode) => void;
    sortedModes: RadarViewMode[];
    minGames: number;
    setMinGames: (n: number) => void;
    maxGames: number;
}

/**
 * Encapsulates all state and derived values for a radar chart's view-mode toggle
 * and min-games slider. Use one instance per radar chart section.
 */
export function useRadarControls(matchups: IColorMatchupRecord[] | undefined): RadarControls {
    const [viewModes, setViewModes] = useState<Set<RadarViewMode>>(new Set(['total']));
    const [minGames, setMinGames] = useState(1);

    const handleToggleMode = (mode: RadarViewMode) => {
        setViewModes((prev) => {
            const next = new Set(prev);
            if (next.has(mode)) {
                // Don't allow deselecting the last mode
                if (next.size > 1) next.delete(mode);
            } else {
                next.add(mode);
            }
            return next;
        });
    };

    const sortedModes = useMemo(() => {
        const order: Record<RadarViewMode, number> = { total: 0, otp: 1, otd: 2 };
        return Array.from(viewModes).sort((a, b) => order[a] - order[b]);
    }, [viewModes]);

    const maxGames = useMemo(() => {
        if (!matchups || matchups.length === 0) return 1;
        let max = 1;
        for (const m of matchups) {
            const g = totalGames(m.total);
            if (g > max) max = g;
        }
        return max;
    }, [matchups]);

    // Keep slider state in range when filters/data shrink max games (range input clamps visually only).
    useEffect(() => {
        setMinGames((prev) => (prev > maxGames ? maxGames : prev));
    }, [maxGames]);

    return { viewModes, handleToggleMode, sortedModes, minGames, setMinGames, maxGames };
}
