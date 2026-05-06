'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { formatBadgeVariantClasses } from '@/app/_components/ui/badge';
import { Button } from '@/app/_components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover';
import { cn } from '@/lib/utils';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';
import { useUser } from '@/app/_contexts/User.context';
import { isAuthenticatedSession } from '@/lib/auth';
import { Role } from '@/app/_utils/roleUtils';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import { parseTierString } from '@/app/_constants/rankingTypes';
import {
    FormatLabels,
    GamesToWinMode,
    LORCANA_GAME_FORMATS,
    LorcanaGameFormat,
    MatchmakingType,
    ModeLabels,
} from '@/app/_constants/constants';

type OngoingGame = {
    id: string;
    isPrivate: boolean;
    player1Username: string;
    player2Username: string;
    player1Lore: number;
    player2Lore: number;
    turnNumber: number;
    player1InkColors: string[];
    player2InkColors: string[];
    player1Role: string;
    player2Role: string;
    player1Avatar: string;
    player2Avatar: string;
    spectatorCount: number;
    matchmakingType: string;
    lorcanaFormat: string;
    gamesToWinMode: string;
    player1RankTier?: string | null;
    player1RankSubTier?: number | null;
    player2RankTier?: string | null;
    player2RankSubTier?: number | null;
};

type GameViewMode = 'all' | 'ranked' | 'casual';
type FormatFilter = 'all' | LorcanaGameFormat;
type ModeFilter = 'all' | GamesToWinMode;

const GAMES_TO_WIN_MODES_FILTER_ORDER = Object.values(GamesToWinMode);

/** Bo1/Bo3: same chip styles in table Mode column and secondary filter row */
const GAMES_TO_WIN_CHIP_CLASS: Record<GamesToWinMode, string> = {
    [GamesToWinMode.BestOfOne]:
        'bg-orange-900/40 text-orange-200 border-orange-600/50',
    [GamesToWinMode.BestOfThree]:
        'bg-rose-900/40 text-rose-200 border-rose-600/50',
};

/** Ranked/Casual: same chip styles in table Match column and All/Ranked/Casual tabs */
const MATCH_RANKED_CHIP_CLASS =
    'bg-amber-900/40 text-amber-200 border-amber-600/50';
const MATCH_CASUAL_CHIP_CLASS =
    'bg-sky-900/40 text-sky-200 border-sky-600/50';

const TIER_RANK: Record<string, number> = {
    'Ink Initiate': 0,
    'Glimmer Caller': 1,
    'Lore Seeker': 2,
    'Illuminary Adept': 3,
    'Master Illumineer': 4,
};

function tierScore(rankTier: string | null | undefined): number {
    const parsed = parseTierString(rankTier ?? undefined);
    if (!parsed) return -1;
    const tierIndex = TIER_RANK[parsed.tier] ?? -1;
    if (tierIndex === -1) return -1;
    const subTier = parsed.subTier;
    return tierIndex * 10 + (subTier === null ? 3 : 4 - subTier);
}

function getMatchmakingLabel(game: OngoingGame): string {
    return game.matchmakingType === MatchmakingType.Ranked ? 'Ranked' : 'Casual';
}

function getLorcanaFormatLabel(game: OngoingGame): string {
    const fmt = game.lorcanaFormat as LorcanaGameFormat;
    return FormatLabels[fmt] ?? game.lorcanaFormat;
}

function getGamesToWinLabel(game: OngoingGame): string {
    return ModeLabels[game.gamesToWinMode] ?? game.gamesToWinMode;
}

function lorcanaFormatPillClass(game: OngoingGame): string {
    const fmt = game.lorcanaFormat as LorcanaGameFormat;
    return (
        formatBadgeVariantClasses[fmt] ?? 'border-zinc-700/60 bg-zinc-800/80 text-zinc-300'
    );
}

function modePillClass(game: OngoingGame): string {
    const mode = game.gamesToWinMode as GamesToWinMode;
    return GAMES_TO_WIN_CHIP_CLASS[mode] ?? 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60';
}

// Ink color name → drop-shadow filter value
const inkShadowFilter: Record<string, string> = {
    amber: 'drop-shadow(0 0 3px rgba(251,191,36,0.8))',
    amethyst: 'drop-shadow(0 0 3px rgba(167,139,250,0.8))',
    emerald: 'drop-shadow(0 0 3px rgba(52,211,153,0.8))',
    ruby: 'drop-shadow(0 0 3px rgba(248,113,113,0.8))',
    sapphire: 'drop-shadow(0 0 3px rgba(96,165,250,0.8))',
    steel: 'drop-shadow(0 0 3px rgba(148,163,184,0.8))',
};

const ALL_INKS = ['amber', 'amethyst', 'emerald', 'ruby', 'sapphire', 'steel'];

function InkIcon({ ink }: { ink: string }) {
    const label = ink === "unknown" ? "Ink colors not yet revealed" : ink;
    return (
        <Image
            src={`/lorcana/inks/${ink}.svg`}
            alt={label}
            title={label}
            width={18}
            height={18}
            className="object-contain -ml-1 first:ml-0"
            style={ink === "unknown" ? undefined : { filter: inkShadowFilter[ink.toLowerCase()] }}
            aria-hidden
        />
    );
}

function RankBadge({ rankTier, isRanked }: { rankTier?: string | null; isRanked: boolean }) {
    if (!isRanked) return null;
    const parsed = parseTierString(rankTier ?? undefined);
    if (!parsed) return null;
    return (
        <TierBadge
            tier={parsed.tier}
            subTier={parsed.subTier}
            size="sm"
            className="shrink-0 min-h-6 min-w-6"
        />
    );
}

function PlayerAvatarNamePopover({
    username,
    avatar,
    role,
}: {
    username: string;
    avatar: string;
    role: Role;
}) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Player: ${username}`}
                    className="flex cursor-pointer items-center justify-center rounded-full bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    <PlayerAvatar avatar={avatar} role={role} size={32} borderSize={2} />
                </button>
            </PopoverTrigger>
            <PopoverContent
                side="top"
                align="center"
                className="w-auto max-w-[min(20rem,calc(100vw-1.5rem))] p-3 text-xs"
            >
                <p className="break-words font-medium text-foreground">{username}</p>
            </PopoverContent>
        </Popover>
    );
}

interface HomePageOngoingGamesTableProps {
    className?: string;
}

const HomePageOngoingGamesTable: React.FC<HomePageOngoingGamesTableProps> = ({
    className,
}) => {
    const router = useRouter();
    const { data: session } = useSession();
    const { user } = useUser();
    const { data, isLoading } = useOngoingGamesQuery();

    const [visibleCount, setVisibleCount] = useState(15);
    const [viewMode, setViewMode] = useState<GameViewMode>('all');
    const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
    const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
    const [selectedInks, setSelectedInks] = useState<Set<string>>(new Set());
    const [spectateErrorOpen, setSpectateErrorOpen] = useState(false);

    const toggleInk = (ink: string) => {
        setSelectedInks((prev) => {
            const next = new Set(prev);
            next.has(ink) ? next.delete(ink) : next.add(ink);
            return next;
        });
        setVisibleCount(15);
    };

    const allGames = useMemo((): OngoingGame[] => {
        if (!data) return [];
        return data.ongoingGames.ongoingGames.flatMap((byFormat) =>
            byFormat.ongoingGames.map((game) => ({
                id: game.id,
                isPrivate: game.isPrivate,
                player1Username: game.player1Username ?? game.player1Id,
                player2Username: game.player2Username ?? game.player2Id,
                player1Lore: game.player1Lore ?? 0,
                player2Lore: game.player2Lore ?? 0,
                turnNumber: game.turnNumber ?? 1,
                player1InkColors: game.player1InkColors ?? [],
                player2InkColors: game.player2InkColors ?? [],
                player1Role: game.player1Role ?? 'Common',
                player2Role: game.player2Role ?? 'Common',
                player1Avatar: game.player1Avatar ?? '',
                player2Avatar: game.player2Avatar ?? '',
                spectatorCount: game.spectatorCount ?? 0,
                player1RankTier: game.player1RankTier ?? null,
                player1RankSubTier: game.player1RankSubTier ?? null,
                player2RankTier: game.player2RankTier ?? null,
                player2RankSubTier: game.player2RankSubTier ?? null,
                matchmakingType: byFormat.format.matchmakingType ?? 'Quick',
                lorcanaFormat: byFormat.format.LorcanaFormat,
                gamesToWinMode: byFormat.format.gamesToWinMode,
            }))
        );
    }, [data]);

    const sortedGames = useMemo((): OngoingGame[] => {
        const ranked = allGames.filter((g) => g.matchmakingType === MatchmakingType.Ranked);
        const casual = allGames.filter((g) => g.matchmakingType !== MatchmakingType.Ranked);

        const sortedRanked = [...ranked].sort((a, b) => {
            const scoreA = Math.max(
                tierScore(a.player1RankTier),
                tierScore(a.player2RankTier)
            );
            const scoreB = Math.max(
                tierScore(b.player1RankTier),
                tierScore(b.player2RankTier)
            );
            return scoreB - scoreA;
        });

        return [...sortedRanked, ...casual];
    }, [allGames]);

    const filteredGames = useMemo(() => {
        let games = sortedGames;
        // matchmaking type
        if (viewMode === 'ranked') games = games.filter((g) => g.matchmakingType === MatchmakingType.Ranked);
        else if (viewMode === 'casual')
            games = games.filter((g) => g.matchmakingType !== MatchmakingType.Ranked);
        // format
        if (formatFilter !== 'all') games = games.filter((g) => g.lorcanaFormat === formatFilter);
        // game mode
        if (modeFilter !== 'all') games = games.filter((g) => g.gamesToWinMode === modeFilter);
        // ink AND filter: all selected inks must appear in the combined colors of both players
        if (selectedInks.size > 0) {
            games = games.filter((g) => {
                const allColors = new Set([...g.player1InkColors, ...g.player2InkColors]);
                return [...selectedInks].every((ink) => allColors.has(ink));
            });
        }
        return games;
    }, [sortedGames, viewMode, formatFilter, modeFilter, selectedInks]);

    const visibleGames = useMemo(
        () => filteredGames.slice(0, visibleCount),
        [filteredGames, visibleCount]
    );

    const hasMore = visibleCount < filteredGames.length;

    const handleShowMore = () => {
        setVisibleCount((prev) => Math.min(prev + 15, filteredGames.length));
    };

    const handleSpectate = async (gameId: string) => {
        try {
            const token = isAuthenticatedSession(session) ? session.jwtToken : undefined;
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_ROOT_URL}/spectate-game`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        gameId,
                        user: user
                            ? { id: user.id, username: user.username }
                            : undefined,
                        ...(token ? { token } : {}),
                    }),
                }
            );
            const responseData = await response.json();
            if (responseData.success) {
                router.push(`/GameBoard?spectator=true&gameId=${gameId}`);
            } else {
                setSpectateErrorOpen(true);
            }
        } catch (err) {
            console.error('Error joining as spectator:', err);
            setSpectateErrorOpen(true);
        }
    };

    const tabLabel =
        viewMode === 'ranked'
            ? 'RANKED GAMES IN PROGRESS'
            : viewMode === 'casual'
              ? 'CASUAL GAMES IN PROGRESS'
              : 'ALL GAMES IN PROGRESS';

    const footerLabel =
        viewMode === 'ranked' ? 'ranked' : viewMode === 'casual' ? 'casual' : '';

    return (
        <>
        <AppCard
            className={cn(
                'h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground',
                className
            )}
        >
            <CardContent className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                        </span>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {tabLabel}
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-black/40 p-0.5 border border-border/60">
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors border',
                                viewMode === 'all'
                                    ? 'bg-white/20 text-white border-white/25'
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            )}
                            onClick={() => {
                                setViewMode('all');
                                setFormatFilter('all');
                                setModeFilter('all');
                                setSelectedInks(new Set());
                                setVisibleCount(15);
                            }}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors border',
                                viewMode === 'ranked'
                                    ? MATCH_RANKED_CHIP_CLASS
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            )}
                            onClick={() => {
                                setViewMode('ranked');
                                setFormatFilter('all');
                                setModeFilter('all');
                                setSelectedInks(new Set());
                                setVisibleCount(15);
                            }}
                        >
                            Ranked
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors border',
                                viewMode === 'casual'
                                    ? MATCH_CASUAL_CHIP_CLASS
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            )}
                            onClick={() => {
                                setViewMode('casual');
                                setFormatFilter('all');
                                setModeFilter('all');
                                setSelectedInks(new Set());
                                setVisibleCount(15);
                            }}
                        >
                            Casual
                        </button>
                    </div>
                </div>

                {/* Secondary filters */}
                <div className="flex flex-wrap gap-x-3 gap-y-2 items-center">
                    {/* Format */}
                    <div className="inline-flex items-center gap-1 rounded-full bg-black/40 p-0.5 border border-border/60">
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors border',
                                formatFilter === 'all'
                                    ? 'bg-white/20 text-white border-white/25'
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            )}
                            onClick={() => { setFormatFilter('all'); setVisibleCount(15); }}
                        >
                            All
                        </button>
                        {LORCANA_GAME_FORMATS.map((fmt) => (
                            <button
                                key={fmt}
                                type="button"
                                className={cn(
                                    'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors border max-w-[9rem] truncate',
                                    formatFilter === fmt
                                        ? formatBadgeVariantClasses[fmt] ??
                                          'bg-white/20 text-white border-white/25'
                                        : 'text-muted-foreground hover:text-foreground border-transparent'
                                )}
                                title={FormatLabels[fmt]}
                                onClick={() => {
                                    setFormatFilter(fmt);
                                    setVisibleCount(15);
                                }}
                            >
                                {FormatLabels[fmt]}
                            </button>
                        ))}
                    </div>

                    {/* Mode */}
                    <div className="inline-flex items-center gap-1 rounded-full bg-black/40 p-0.5 border border-border/60">
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors border',
                                modeFilter === 'all'
                                    ? 'bg-white/20 text-white border-white/25'
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            )}
                            onClick={() => { setModeFilter('all'); setVisibleCount(15); }}
                        >
                            All
                        </button>
                        {GAMES_TO_WIN_MODES_FILTER_ORDER.map((mode) => (
                            <button
                                key={mode}
                                type="button"
                                className={cn(
                                    'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors border max-w-[9rem] truncate',
                                    modeFilter === mode
                                        ? GAMES_TO_WIN_CHIP_CLASS[mode]
                                        : 'text-muted-foreground hover:text-foreground border-transparent'
                                )}
                                title={ModeLabels[mode]}
                                onClick={() => {
                                    setModeFilter(mode);
                                    setVisibleCount(15);
                                }}
                            >
                                {ModeLabels[mode]}
                            </button>
                        ))}
                    </div>

                    {/* Inks */}
                    <div className="inline-flex items-center gap-1 rounded-sm p-1">
                        {ALL_INKS.map((ink) => (
                            <button
                                key={ink}
                                type="button"
                                className={cn(
                                    'transition-all',
                                    selectedInks.has(ink)
                                        ? 'ring-2 ring-white/80 ring-offset-1 ring-offset-black/60 rounded-full'
                                        : 'opacity-50'
                                )}
                                onClick={() => toggleInk(ink)}
                                title={ink}
                                aria-label={`Filter by ${ink}`}
                                aria-pressed={selectedInks.has(ink)}
                            >
                                <Image
                                    src={`/lorcana/inks/${ink}.svg`}
                                    alt={ink}
                                    width={18}
                                    height={18}
                                    className="object-contain"
                                    style={{ filter: inkShadowFilter[ink] }}
                                    aria-hidden
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table: full card width; overflow-x-auto when columns exceed viewport */}
                <div className="relative -mx-6 min-w-0 overflow-x-auto">
                        {isLoading ? (
                            <div className="py-6 text-center text-xs text-muted-foreground">
                                Loading games...
                            </div>
                        ) : filteredGames.length === 0 ? (
                            <div className="py-6 text-center text-xs text-muted-foreground">
                                No games in progress
                            </div>
                        ) : (
                            <table className="w-full border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-border/60 bg-black/40">
                                        <th className="whitespace-nowrap w-px px-3 py-2" scope="col">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                        <th className="whitespace-nowrap min-w-[7rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Player 1
                                        </th>
                                        <th className="whitespace-nowrap min-w-[5.5rem] px-4 py-2 text-center font-semibold text-muted-foreground">
                                            Score
                                        </th>
                                        <th className="whitespace-nowrap min-w-[7rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Player 2
                                        </th>
                                        <th className="whitespace-nowrap px-2 py-2 w-24 min-w-[5.5rem] text-center font-semibold text-muted-foreground">
                                            Turn
                                        </th>
                                        <th className="whitespace-nowrap min-w-[5.25rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Match
                                        </th>
                                        <th className="whitespace-nowrap min-w-[7.5rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Format
                                        </th>
                                        <th className="whitespace-nowrap min-w-[4.5rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Mode
                                        </th>
                                        <th className="whitespace-nowrap min-w-[4.5rem] px-3 py-2 text-center font-semibold text-muted-foreground">
                                            <span className="hidden sm:inline">Spectators</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleGames.map((game) => {
                                        const isRanked = game.matchmakingType === MatchmakingType.Ranked;
                                        const p1Leading = game.player1Lore > game.player2Lore;
                                        const p2Leading = game.player2Lore > game.player1Lore;

                                        return (
                                            <tr
                                                key={game.id}
                                                className="border-b border-border/40 hover:bg-black/40 transition-colors"
                                            >
                                                {/* Actions */}
                                                <td className="w-px px-3 py-2 align-middle">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-xs h-8 px-2.5"
                                                        disabled={game.isPrivate}
                                                        onClick={() => handleSpectate(game.id)}
                                                    >
                                                        Spectate
                                                    </Button>
                                                </td>

                                                {/* P1 side */}
                                                <td className="px-2 py-2 align-middle">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <RankBadge rankTier={game.player1RankTier} isRanked={isRanked} />
                                                        <span className="hidden sm:inline truncate max-w-[10rem] md:max-w-[13rem] font-medium text-foreground">
                                                            {game.player1Username}
                                                        </span>
                                                        <PlayerAvatarNamePopover
                                                            username={game.player1Username}
                                                            avatar={game.player1Avatar}
                                                            role={(game.player1Role as Role) ?? Role.Common}
                                                        />
                                                        <div className="flex items-center">
                                                            {game.player1InkColors.length === 0
                                                                ? <InkIcon ink="unknown" />
                                                                : game.player1InkColors.map((ink) => (
                                                                    <InkIcon key={ink} ink={ink} />
                                                                ))
                                                            }
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Score */}
                                                <td className="px-4 py-2 text-center align-middle whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                                                        <span className={cn(
                                                            'tabular-nums font-mono font-semibold',
                                                            p1Leading ? 'text-amber-300' : 'text-muted-foreground'
                                                        )}>
                                                            {game.player1Lore}
                                                        </span>
                                                        <span className="text-muted-foreground">—</span>
                                                        <span className={cn(
                                                            'tabular-nums font-mono font-semibold',
                                                            p2Leading ? 'text-amber-300' : 'text-muted-foreground'
                                                        )}>
                                                            {game.player2Lore}
                                                        </span>
                                                    </span>
                                                </td>

                                                {/* P2 side (mirrored) */}
                                                <td className="px-2 py-2 align-middle">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <div className="flex items-center">
                                                            {game.player2InkColors.length === 0
                                                                ? <InkIcon ink="unknown" />
                                                                : game.player2InkColors.map((ink) => (
                                                                    <InkIcon key={ink} ink={ink} />
                                                                ))
                                                            }
                                                        </div>
                                                        <PlayerAvatarNamePopover
                                                            username={game.player2Username}
                                                            avatar={game.player2Avatar}
                                                            role={(game.player2Role as Role) ?? Role.Common}
                                                        />
                                                        <span className="hidden sm:inline truncate max-w-[10rem] md:max-w-[13rem] font-medium text-foreground">
                                                            {game.player2Username}
                                                        </span>
                                                        <RankBadge rankTier={game.player2RankTier} isRanked={isRanked} />
                                                    </div>
                                                </td>

                                                {/* Turn */}
                                                <td className="px-2 py-2 text-center align-middle whitespace-nowrap">
                                                    <span className="inline-flex items-center justify-center rounded-full bg-zinc-800/80 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-zinc-300 border border-zinc-700/60">
                                                        Turn {game.turnNumber}
                                                    </span>
                                                </td>

                                                {/* Match (ranked / casual) */}
                                                <td className="px-3 py-2 text-center align-middle whitespace-nowrap">
                                                    <span
                                                        className={cn(
                                                            'inline-flex min-w-[4rem] items-center justify-center rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide border',
                                                            isRanked
                                                                ? MATCH_RANKED_CHIP_CLASS
                                                                : MATCH_CASUAL_CHIP_CLASS
                                                        )}
                                                    >
                                                        {getMatchmakingLabel(game)}
                                                    </span>
                                                </td>

                                                {/* Lorcana format */}
                                                <td className="px-3 py-2 text-center align-middle whitespace-nowrap">
                                                    <span
                                                        className={cn(
                                                            'inline-flex min-w-[5.5rem] items-center justify-center rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide border',
                                                            lorcanaFormatPillClass(game)
                                                        )}
                                                    >
                                                        {getLorcanaFormatLabel(game)}
                                                    </span>
                                                </td>

                                                {/* Bo1 / Bo3 */}
                                                <td className="px-2 py-2 text-center align-middle whitespace-nowrap">
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide border',
                                                            modePillClass(game)
                                                        )}
                                                    >
                                                        {getGamesToWinLabel(game)}
                                                    </span>
                                                </td>

                                                {/* Spectators */}
                                                <td className="px-3 py-2 text-center align-middle whitespace-nowrap">
                                                    {game.spectatorCount > 0 ? (
                                                        <span className="inline-flex items-center justify-center gap-1 text-muted-foreground">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 shrink-0">
                                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                                <circle cx="12" cy="12" r="3" />
                                                            </svg>
                                                            {game.spectatorCount}
                                                        </span>
                                                    ) : null}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                </div>

                {/* Footer */}
                <div className="pt-2 flex items-center justify-between gap-3">
                    <p className="text-[0.7rem] text-muted-foreground">
                        Showing{' '}
                        <span className="font-semibold text-foreground">
                            {visibleGames.length}
                        </span>{' '}
                        of{' '}
                        <span className="font-semibold text-foreground">
                            {filteredGames.length}
                        </span>
                        {footerLabel ? ` ${footerLabel}` : ''} games
                    </p>
                    {hasMore && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleShowMore}
                            className="text-xs"
                        >
                            Show more
                        </Button>
                    )}
                </div>
            </CardContent>
        </AppCard>
        <AppDialog
            open={spectateErrorOpen}
            onOpenChange={setSpectateErrorOpen}
            title="Can't spectate this game"
            description="You are one of the players in this game. Go back to your active game by clicking Continue Game in the top bar."
        >
            {null}
        </AppDialog>
        </>
    );
};

export default HomePageOngoingGamesTable;
