'use client';

import React, { useMemo, useState } from 'react';
import type { IRecentGameResult } from '@/app/_hooks/data/deckStats.types';
import { InkColorIcons } from './InkColorIcons';

interface RecentResultsStripProps {
    results: IRecentGameResult[];
    max?: number;
}

const RESULT_COLORS: Record<string, string> = {
    win: 'bg-green-500',
    loss: 'bg-red-500',
    draw: 'bg-gray-500',
};

const RESULT_TEXT_COLORS: Record<string, string> = {
    win: 'text-green-400',
    loss: 'text-red-400',
    draw: 'text-gray-400',
};

type ResultSortKey = 'date' | 'result' | 'opponent' | 'play' | 'queue' | 'format' | 'mode';
type SortDir = 'asc' | 'desc';

export const RecentResultsStrip: React.FC<RecentResultsStripProps> = ({
    results,
    max = 20,
}) => {
    const visible = results.slice(0, max);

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
            className={`py-1.5 px-2 text-muted-foreground font-medium ${align} cursor-pointer hover:text-foreground transition-colors select-none`}
            onClick={() => handleSort(sortKeyVal)}
        >
            {label}
            {sortKey === sortKeyVal && (
                <span className="ml-1 text-[10px]">{sortDir === 'asc' ? '▲' : '▼'}</span>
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
                        className={`w-5 h-5 rounded-full ${RESULT_COLORS[r.result] ?? 'bg-gray-500'} flex items-center justify-center text-[9px] font-bold text-white`}
                        title={`${r.result.toUpperCase()} vs ${r.opponentColors}${r.otp ? ' (OTP)' : ' (OTD)'} — ${new Date(r.playedAt).toLocaleDateString()}`}
                    >
                        {r.result.charAt(0).toUpperCase()}
                    </div>
                ))}
            </div>

            {/* Detailed list */}
            <div className="overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-border text-left">
                            <SortHeader label="Date" sortKeyVal="date" />
                            <SortHeader label="Result" sortKeyVal="result" />
                            <SortHeader label="Opponent" sortKeyVal="opponent" />
                            <SortHeader label="Play" sortKeyVal="play" />
                            <SortHeader label="Queue" sortKeyVal="queue" />
                            <SortHeader label="Format" sortKeyVal="format" />
                            <SortHeader label="Mode" sortKeyVal="mode" />
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((r, i) => (
                            <tr key={`${r.gameId}-detail-${i}`} className="border-b border-border/30 hover:bg-muted/30">
                                <td className="py-1.5 px-2 text-muted-foreground whitespace-nowrap">
                                    {new Date(r.playedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                                    <span className="text-muted-foreground/70">{new Date(r.playedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                                </td>
                                <td className="py-1.5 px-2">
                                    <span className={`font-bold ${RESULT_TEXT_COLORS[r.result] ?? 'text-gray-400'}`}>
                                        {r.result.toUpperCase()}
                                    </span>
                                </td>
                                <td className="py-1.5 px-2">
                                    <InkColorIcons colors={r.opponentColors} className="flex items-center -space-x-0.5" />
                                </td>
                                <td className="py-1.5 px-2">
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${r.otp ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                        {r.otp ? 'OTP' : 'OTD'}
                                    </span>
                                </td>
                                <td className="py-1.5 px-2 text-muted-foreground capitalize">{r.matchmakingType}</td>
                                <td className="py-1.5 px-2 text-muted-foreground capitalize">{r.format}</td>
                                <td className="py-1.5 px-2 text-muted-foreground capitalize">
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
