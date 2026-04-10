"use client";

import React, { useMemo, useState } from "react";
import type { IColorMatchupRecord } from "@/app/_hooks/data/deckStats.types";
import { winRate, totalGames } from "./deckStatsUtils";
import { InkColorIcons } from "./InkColorIcons";

interface MatchupTableProps {
    matchups: IColorMatchupRecord[];
}

type MatchupSortKey = 'opponent' | 'games' | 'wins' | 'losses' | 'draws' | 'winRate' | 'otpRate' | 'otdRate';
type SortDir = 'asc' | 'desc';

export const MatchupTable: React.FC<MatchupTableProps> = ({ matchups }) => {
    const [sortKey, setSortKey] = useState<MatchupSortKey>('games');
    const [sortDir, setSortDir] = useState<SortDir>('desc');

    const handleSort = (key: MatchupSortKey) => {
        if (sortKey === key) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDir('desc');
        }
    };

    const sorted = useMemo(() => {
        const arr = [...matchups];
        arr.sort((a, b) => {
            let av: number | string = 0;
            let bv: number | string = 0;
            switch (sortKey) {
                case 'opponent': av = a.opponentColors; bv = b.opponentColors; break;
                case 'games': av = totalGames(a.total); bv = totalGames(b.total); break;
                case 'wins': av = a.total.wins; bv = b.total.wins; break;
                case 'losses': av = a.total.losses; bv = b.total.losses; break;
                case 'draws': av = a.total.draws; bv = b.total.draws; break;
                case 'winRate': av = winRate(a.total); bv = winRate(b.total); break;
                case 'otpRate': av = winRate(a.otp); bv = winRate(b.otp); break;
                case 'otdRate': av = winRate(a.otd); bv = winRate(b.otd); break;
            }
            if (typeof av === 'string' && typeof bv === 'string') {
                return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
            }
            return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
        });
        return arr;
    }, [matchups, sortKey, sortDir]);

    const SortHeader: React.FC<{ label: string; sortKeyVal: MatchupSortKey; align?: string }> = ({ label, sortKeyVal, align = 'text-right' }) => (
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

    if (matchups.length === 0) {
        return (
            <p className="text-sm text-muted-foreground text-center py-4">
                No matchup data
            </p>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-[480px] w-full text-sm">
                <thead>
                    <tr className="border-b border-border text-left">
                        <SortHeader label="Opponent" sortKeyVal="opponent" align="text-left" />
                        <SortHeader label="Games" sortKeyVal="games" />
                        <SortHeader label="W" sortKeyVal="wins" />
                        <SortHeader label="L" sortKeyVal="losses" />
                        <SortHeader label="D" sortKeyVal="draws" />
                        <SortHeader label="Win %" sortKeyVal="winRate" />
                        <SortHeader label="OTP %" sortKeyVal="otpRate" />
                        <SortHeader label="OTD %" sortKeyVal="otdRate" />
                    </tr>
                </thead>
                <tbody>
                    {sorted.map((m) => {
                        const wr = winRate(m.total);
                        return (
                            <tr
                                key={m.opponentColors}
                                className="border-b border-border/50 hover:bg-muted/40"
                            >
                                <td className="py-2 px-3">
                                    <InkColorIcons colors={m.opponentColors} size="md" />
                                </td>
                                <td className="py-2 px-3 text-right">
                                    {totalGames(m.total)}
                                </td>
                                <td className="py-2 px-3 text-right text-green-400">
                                    {m.total.wins}
                                </td>
                                <td className="py-2 px-3 text-right text-red-400">
                                    {m.total.losses}
                                </td>
                                <td className="py-2 px-3 text-right text-muted-foreground">
                                    {m.total.draws}
                                </td>
                                <td
                                    className={`py-2 px-3 text-right font-medium ${wr >= 50 ? "text-green-400" : "text-red-400"}`}
                                >
                                    {wr.toFixed(1)}%
                                </td>
                                <td className="py-2 px-3 text-right">
                                    {winRate(m.otp).toFixed(1)}%
                                </td>
                                <td className="py-2 px-3 text-right">
                                    {winRate(m.otd).toFixed(1)}%
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};
