'use client';

import React, { useMemo, useState } from 'react';
import type { IRecentGameResult } from '@/app/_hooks/data/deckStats.types';
import { InkColorIcons } from './InkColorIcons';
import { RESULT_BG_CLASS, RESULT_TEXT_CLASS } from '@/app/_constants/statsColors';

interface RecentResultsStripProps {
    results: IRecentGameResult[];
    max?: number;
    /** When > 1, results with turnNumber < minTurn are dimmed to indicate they are excluded from stats. */
    minTurn?: number;
}

type ResultSortKey = 'date' | 'result' | 'opponent' | 'play' | 'queue' | 'format' | 'mode' | 'turns';
type SortDir = 'asc' | 'desc';

function takeMostRecentResults(results: IRecentGameResult[], max: number): IRecentGameResult[] {
    if (results.length <= max) {
        return [...results];
    }
    return [...results]
        .sort((a, b) => {
            const bt = new Date(b.playedAt).getTime();
            const at = new Date(a.playedAt).getTime();
            if (bt !== at) return bt - at;
            return b.gameId.localeCompare(a.gameId);
        })
        .slice(0, max);
}

export const RecentResultsStrip: React.FC<RecentResultsStripProps> = ({
    results,
    max = 20,
    minTurn = 1,
}) => {
    /** Limit to the N newest games by wall-clock time; display sort applies only within this set. */
    const visible = useMemo(() => takeMostRecentResults(results, max), [results, max]);

    /** Returns true when a result is excluded by the current minTurn filter. */
    const isFilteredOut = (r: IRecentGameResult): boolean => {
        if (minTurn <= 1) return false;
        if (r.turnNumber == null) return false;
        return r.turnNumber < minTurn;
    };

    const [sortKey, setSortKey] = useState<ResultSortKey>('date');
    const [sortDir, setSortDir] = useState<SortDir>('desc');

    const handleSort = (key: ResultSortKey) => {
        if (sortKey === key) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDir(key === 'date' ? 'desc' : 'asc');
        }
    };

    const sorted = useMemo(() => {
        const arr = [...visible];
        arr.sort((a, b) => {
            let av: string | number = '';
            let bv: string | number = '';
            switch (sortKey) {
                case 'date': av = new Date(a.playedAt).getTime(); bv = new Date(b.playedAt).getTime(); break;
                case 'result': av = a.result; bv = b.result; break;
                case 'opponent': av = a.opponentColors; bv = b.opponentColors; break;
                case 'play': av = a.otp ? 1 : 0; bv = b.otp ? 1 : 0; break;
                case 'queue': av = a.matchmakingType; bv = b.matchmakingType; break;
                case 'format': av = a.format; bv = b.format; break;
                case 'mode': av = a.mode; bv = b.mode; break;
                case 'turns': av = a.turnNumber ?? -1; bv = b.turnNumber ?? -1; break;
            }
            if (typeof av === 'string' && typeof bv === 'string') {
                return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
            }
            return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
        });
        return arr;
    }, [visible, sortKey, sortDir]);

    const SortHeader: React.FC<{ label: string; sortKeyVal: ResultSortKey; align?: string }> = ({ label, sortKeyVal, align = 'text-left' }) => (
        <th
            className={`py-2 px-3 text-muted-foreground font-medium ${align} cursor-pointer hover:text-foreground transition-colors select-none`}
            onClick={() => handleSort(sortKeyVal)}
            aria-sort={sortKey === sortKeyVal ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
        >
            {label}
            {sortKey === sortKeyVal && (
                <span className="ml-1 text-[10px]" aria-hidden="true">{sortDir === 'asc' ? '▲' : '▼'}</span>
            )}
        </th>
    );

    if (visible.length === 0) {
        return (
            <p className="text-sm text-muted-foreground text-center py-4">
                No recent games
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Compact dot strip summary — follows sort order */}
            <div className="flex flex-wrap gap-1.5 items-center">
                {sorted.map((r, i) => (
                    <div
                        key={`${r.gameId}-${i}`}
                        className={`w-5 h-5 rounded-full ${RESULT_BG_CLASS[r.result as keyof typeof RESULT_BG_CLASS] ?? 'bg-gray-500'} flex items-center justify-center text-[11px] font-bold text-white transition-opacity ${isFilteredOut(r) ? 'opacity-40' : ''}`}
                        title={`${r.result.toUpperCase()} vs ${r.opponentColors}${r.otp ? ' (OTP)' : ' (OTD)'}${r.turnNumber != null ? ` — T${r.turnNumber}` : ''} — ${new Date(r.playedAt).toLocaleDateString()}`}
                    >
                        {r.result.charAt(0).toUpperCase()}
                    </div>
                ))}
            </div>

            {/* Detailed list */}
            <div className="overflow-x-auto">
                <table className="min-w-[580px] w-full text-xs">
                    <thead>
                        <tr className="border-b border-border text-left">
                            <SortHeader label="Date" sortKeyVal="date" />
                            <SortHeader label="Result" sortKeyVal="result" />
                            <SortHeader label="Opponent" sortKeyVal="opponent" />
                            <SortHeader label="Play" sortKeyVal="play" />
                            <SortHeader label="Turns" sortKeyVal="turns" />
                            <SortHeader label="Queue" sortKeyVal="queue" />
                            <SortHeader label="Format" sortKeyVal="format" />
                            <SortHeader label="Mode" sortKeyVal="mode" />
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((r, i) => (
                            <tr
                                key={`${r.gameId}-detail-${i}`}
                                className={`border-b border-border/50 hover:bg-muted/40 transition-opacity ${isFilteredOut(r) ? 'opacity-40' : ''}`}
                            >
                                <td className="py-2 px-3 text-muted-foreground whitespace-nowrap">
                                    {new Date(r.playedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                                    <span className="text-muted-foreground/70">{new Date(r.playedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                                </td>
                                <td className="py-2 px-3">
                                    <span className={`font-bold ${RESULT_TEXT_CLASS[r.result as keyof typeof RESULT_TEXT_CLASS] ?? 'text-gray-400'}`}>
                                        {r.result.toUpperCase()}
                                    </span>
                                </td>
                                <td className="py-2 px-3">
                                    <InkColorIcons size="md" colors={r.opponentColors} className="flex items-center -space-x-0.5" />
                                </td>
                                <td className="py-2 px-3">
                                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${r.otp ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                        {r.otp ? 'OTP' : 'OTD'}
                                    </span>
                                </td>
                                <td className="py-2 px-3">
                                    <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
                                        {r.turnNumber != null ? `T${r.turnNumber}` : '—'}
                                    </span>
                                </td>
                                <td className="py-2 px-3 text-muted-foreground capitalize">{r.matchmakingType}</td>
                                <td className="py-2 px-3 text-muted-foreground capitalize">{r.format}</td>
                                <td className="py-2 px-3 text-muted-foreground capitalize">
                                    {r.mode === 'bestOfOne' ? 'Bo1' : r.mode === 'bestOfThree' ? 'Bo3' : r.mode}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <p className="text-xs text-muted-foreground">
                Showing last {sorted.length} game{sorted.length !== 1 ? 's' : ''} (sorted by {sortKey})
            </p>
        </div>
    );
};
