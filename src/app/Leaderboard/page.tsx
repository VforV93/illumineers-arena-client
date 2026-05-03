'use client';

import React, { useMemo, useState } from 'react';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from '@/app/_components/ui/card';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from '@/app/_components/ui/select';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import { cn } from '@/lib/utils';

type LeaderboardVariantId = 'constructed-bo3' | 'constructed-bo1' | 'infinity-bo3';

type LeaderboardVariant = {
    id: LeaderboardVariantId;
    label: string;
};

const LEADERBOARD_VARIANTS: LeaderboardVariant[] = [
    { id: 'constructed-bo3', label: 'Constructed · Bo3' },
    { id: 'constructed-bo1', label: 'Constructed · Bo1' },
    { id: 'infinity-bo3', label: 'Infinity · Bo3' },
];

type LeaderboardEntry = {
    rank: number;
    username: string;
    rating: number;
    games: number;
    wins: number;
    role: Role;
};

const mockLeaderboard: LeaderboardEntry[] = Array.from({ length: 100 }).map(
    (_unused, index) => {
        const rank = index + 1;
        const baseRating = 2300 - index * 4;
        const games = 80 + Math.floor(Math.random() * 120);
        const winRateBase =
            rank <= 10 ? 0.72 : rank <= 25 ? 0.67 : rank <= 50 ? 0.62 : 0.58;
        const winRateJitter = (Math.random() - 0.5) * 0.06;
        const winRate = Math.min(
            0.9,
            Math.max(0.5, winRateBase + winRateJitter)
        );
        const wins = Math.round(games * winRate);

        const role: Role =
            rank === 1
                ? Role.Enchanted
                : rank <= 10
                  ? Role.Legendary
                  : rank <= 30
                    ? Role.Iconic
                    : rank <= 60
                      ? Role.SuperMod
                      : Role.Common;

        return {
            rank,
            username:
                rank === 1
                    ? 'Illumineer_Prime'
                    : rank === 2
                      ? 'RubyStorm'
                      : rank === 3
                        ? 'SapphireControl'
                        : `Player_${rank.toString().padStart(3, '0')}`,
            rating: baseRating,
            games,
            wins,
            role,
        };
    }
);

const formatWinRate = (wins: number, games: number) => {
    if (!games) return '0%';
    const pct = (wins / games) * 100;
    return `${pct.toFixed(1)}%`;
};

const LeaderboardPage: React.FC = () => {
    const [variant, setVariant] = useState<LeaderboardVariantId>('constructed-bo3');

    const entries = useMemo(() => {
        // In the future, filter by `variant`. For now mock data is shared.
        return mockLeaderboard;
    }, [variant]);

    return (
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="shrink-0 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-lg sm:text-2xl m-0 leading-tight">
                            Leaderboard
                        </CardTitle>
                        <CardDescription>
                            Top 100 illumineers across ranked ladders.
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Select
                            value={variant}
                            onValueChange={(value) =>
                                setVariant(value as LeaderboardVariantId)
                            }
                        >
                            <SelectTrigger className="w-full sm:w-[220px] bg-black/40 border-white/40">
                                <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                                {LEADERBOARD_VARIANTS.map((v) => (
                                    <SelectItem key={v.id} value={v.id}>
                                        {v.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 flex flex-col px-0 pb-4 sm:px-2">
                    <div className="relative px-4 sm:px-6">
                        <div className="overflow-x-auto rounded-lg border border-border/70 bg-black/40">
                            <table className="w-full border-collapse text-xs md:text-sm">
                                <thead>
                                    <tr className="border-b border-border/70 bg-black/50">
                                        <th className="px-4 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap">
                                            Rank
                                        </th>
                                        <th className="px-4 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap">
                                            Player
                                        </th>
                                        <th className="px-4 py-2 text-right font-semibold text-muted-foreground whitespace-nowrap">
                                            Rating
                                        </th>
                                        <th className="px-4 py-2 text-right font-semibold text-muted-foreground whitespace-nowrap">
                                            Games
                                        </th>
                                        <th className="px-4 py-2 text-right font-semibold text-muted-foreground whitespace-nowrap">
                                            Win rate
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entries.map((entry) => {
                                        const roleGlow = roles_colors[entry.role];
                                        const isTop3 = entry.rank <= 3;
                                        const rankBadgeClasses = isTop3
                                            ? entry.rank === 1
                                                ? 'from-amber-300 via-yellow-400 to-amber-600 border-amber-300'
                                                : entry.rank === 2
                                                  ? 'from-slate-200 via-slate-300 to-slate-500 border-slate-200'
                                                  : 'from-amber-700 via-amber-800 to-yellow-900 border-amber-700'
                                            : 'from-slate-700 via-slate-800 to-slate-900 border-slate-600';

                                        return (
                                            <tr
                                                key={entry.rank}
                                                className={cn(
                                                    'border-b border-border/50 bg-black/20',
                                                    'hover:bg-black/40 transition-colors'
                                                )}
                                            >
                                                <td className="px-4 py-2 align-middle">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={cn(
                                                                'inline-flex h-7 w-7 items-center justify-center rounded-full border text-[0.7rem] font-bold text-black shadow-sm bg-gradient-to-br',
                                                                rankBadgeClasses
                                                            )}
                                                        >
                                                            {entry.rank}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2 align-middle">
                                                    <span
                                                        className="inline-flex max-w-[10rem] md:max-w-[14rem] truncate text-sm font-medium text-foreground"
                                                        style={{
                                                            color: roles_colors[entry.role],
                                                            textShadow: `0 0 2px black`,
                                                        }}
                                                    >
                                                        {entry.username}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2 text-right align-middle">
                                                    <span className="font-semibold tabular-nums">
                                                        {entry.rating}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2 text-right align-middle">
                                                    <span className="tabular-nums">
                                                        {entry.games}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2 text-right align-middle">
                                                    <span className="tabular-nums">
                                                        {formatWinRate(
                                                            entry.wins,
                                                            entry.games
                                                        )}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-2 text-[0.7rem] text-muted-foreground">
                            Showing top 100 players for{' '}
                            {
                                LEADERBOARD_VARIANTS.find(
                                    (v) => v.id === variant
                                )?.label
                            }
                            .
                        </p>
                    </div>
                </CardContent>
            </Card>
        </PageContainer>
    );
};

export default LeaderboardPage;

