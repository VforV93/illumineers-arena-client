import { describe, it, expect } from 'vitest';
import type { IStatBreakdown, IStatBlock } from '@/app/_hooks/data/deckStats.types';
import {
    aggregateFromMinTurn,
    aggregateStatsWithMinTurn,
    hasPerTurnBreakdown,
    mergeByTurnMaps,
    totalGames,
} from './deckStatsUtils';

function wl(wins: number, losses: number, draws = 0) {
    return { wins, losses, draws };
}

function statBlock(total: ReturnType<typeof wl>): IStatBlock {
    const t = wl(total.wins, total.losses, total.draws);
    return { total: t, otp: { ...t }, otd: { ...t } };
}

function baseBreakdown(overrides: Partial<IStatBreakdown> = {}): IStatBreakdown {
    return {
        matchmakingType: 'constructed',
        format: 'core',
        mode: 'bestOfOne',
        setId: 'set1',
        stats: statBlock(wl(10, 5)),
        matchups: [],
        currentWinStreak: 0,
        longestWinStreak: 0,
        byTurn: {},
        byTurnMatch: {},
        ...overrides,
    };
}

describe('hasPerTurnBreakdown', () => {
    it('is false for an empty map', () => {
        expect(hasPerTurnBreakdown({})).toBe(false);
    });

    it('is true when any turn bucket exists', () => {
        expect(hasPerTurnBreakdown({ 1: statBlock(wl(0, 0)) })).toBe(true);
    });
});

describe('aggregateStatsWithMinTurn', () => {
    it('uses flat stats when minTurn > 1 but merged byTurn is empty (legacy data)', () => {
        const b = baseBreakdown();
        const merged = mergeByTurnMaps([b.byTurn]);
        expect(hasPerTurnBreakdown(merged)).toBe(false);

        const out = aggregateStatsWithMinTurn([b], merged, 4);
        expect(totalGames(out.total)).toBe(15);
        expect(out.total.wins).toBe(10);
    });

    it('uses by-turn aggregation when per-turn data exists and minTurn > 1', () => {
        const byTurn = {
            1: statBlock(wl(1, 0)),
            2: statBlock(wl(2, 0)),
            3: statBlock(wl(4, 0)),
        };
        const b = baseBreakdown({
            stats: statBlock(wl(7, 0)),
            byTurn,
        });
        const merged = mergeByTurnMaps([b.byTurn]);
        const out = aggregateStatsWithMinTurn([b], merged, 2);
        const direct = aggregateFromMinTurn(merged, 2);
        expect(totalGames(out.total)).toBe(totalGames(direct.total));
        expect(out.total.wins).toBe(6);
    });

    it('matches flat aggregation when minTurn is 1', () => {
        const b = baseBreakdown({
            byTurn: { 2: statBlock(wl(1, 1)) },
        });
        const merged = mergeByTurnMaps([b.byTurn]);
        const out = aggregateStatsWithMinTurn([b], merged, 1);
        expect(totalGames(out.total)).toBe(15);
    });
});
