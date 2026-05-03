'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { Button } from '@/app/_components/ui/button';
import { cn } from '@/lib/utils';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';
import { useUser } from '@/app/_contexts/User.context';
import { isAuthenticatedSession } from '@/lib/auth';
import { Role } from '@/app/_utils/roleUtils';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import { parseTierString } from '@/app/_constants/rankingTypes';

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
type FormatFilter = 'all' | 'core' | 'infinity' | 'nextSetPreview';
type ModeFilter = 'all' | 'bestOfOne' | 'bestOfThree';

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

function buildFormatLabel(game: OngoingGame): string {
    const typeLabel = game.matchmakingType === 'Ranked' ? 'Ranked' : 'Casual';

    const formatLabel =
        game.lorcanaFormat === 'core'
            ? 'Core'
            : game.lorcanaFormat === 'nextSetPreview'
              ? 'Next Set'
              : game.lorcanaFormat === 'infinity'
                ? 'Infinity'
                : game.lorcanaFormat;

    const modeLabel =
        game.gamesToWinMode === 'bestOfOne'
            ? 'Bo1'
            : game.gamesToWinMode === 'bestOfThree'
              ? 'Bo3'
              : game.gamesToWinMode;

    return `${typeLabel} · ${formatLabel} · ${modeLabel}`;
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
    return <TierBadge tier={parsed.tier} subTier={parsed.subTier} size="sm" />;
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
    const [expandedNames, setExpandedNames] = useState<Set<string>>(new Set());
    const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
    const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
    const [selectedInks, setSelectedInks] = useState<Set<string>>(new Set());
    const [spectateErrorOpen, setSpectateErrorOpen] = useState(false);

    const toggleName = (id: string) =>
        setExpandedNames((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });

    const toggleInk = (ink: string) =>
        setSelectedInks((prev) => {
            const next = new Set(prev);
            next.has(ink) ? next.delete(ink) : next.add(ink);
            return next;
        });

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
        const ranked = allGames.filter((g) => g.matchmakingType === 'Ranked');
        const casual = allGames.filter((g) => g.matchmakingType !== 'Ranked');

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
        if (viewMode === 'ranked') games = games.filter((g) => g.matchmakingType === 'Ranked');
        else if (viewMode === 'casual') games = games.filter((g) => g.matchmakingType !== 'Ranked');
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
            <CardContent className="space-y-3">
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
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors',
                                viewMode === 'all'
                                    ? 'bg-white/20 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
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
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors',
                                viewMode === 'ranked'
                                    ? 'bg-emerald-600/80 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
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
                                'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors',
                                viewMode === 'casual'
                                    ? 'bg-sky-600/80 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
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
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                formatFilter === 'all'
                                    ? 'bg-white/20 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setFormatFilter('all'); setVisibleCount(15); }}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                formatFilter === 'core'
                                    ? 'bg-indigo-600/70 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setFormatFilter('core'); setVisibleCount(15); }}
                        >
                            Core
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                formatFilter === 'infinity'
                                    ? 'bg-teal-600/70 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setFormatFilter('infinity'); setVisibleCount(15); }}
                        >
                            Infy
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                formatFilter === 'nextSetPreview'
                                    ? 'bg-violet-600/70 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setFormatFilter('nextSetPreview'); setVisibleCount(15); }}
                        >
                            Next Set
                        </button>
                    </div>

                    {/* Mode */}
                    <div className="inline-flex items-center gap-1 rounded-full bg-black/40 p-0.5 border border-border/60">
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                modeFilter === 'all'
                                    ? 'bg-white/20 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setModeFilter('all'); setVisibleCount(15); }}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                modeFilter === 'bestOfOne'
                                    ? 'bg-orange-600/70 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setModeFilter('bestOfOne'); setVisibleCount(15); }}
                        >
                            Bo1
                        </button>
                        <button
                            type="button"
                            className={cn(
                                'px-2 py-0.5 text-[0.65rem] font-medium rounded-full transition-colors',
                                modeFilter === 'bestOfThree'
                                    ? 'bg-rose-600/70 text-white'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            onClick={() => { setModeFilter('bestOfThree'); setVisibleCount(15); }}
                        >
                            Bo3
                        </button>
                    </div>

                    {/* Inks */}
                    <div className="inline-flex items-center gap-1 rounded-sm bg-black/40 p-1 border border-border/60">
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

                {/* Table */}
                <div className="relative -mx-4 md:mx-0">
                    <div className="overflow-x-auto">
                        {isLoading ? (
                            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                                Loading games...
                            </div>
                        ) : filteredGames.length === 0 ? (
                            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                                No games in progress
                            </div>
                        ) : (
                            <table className="w-full border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-border/60 bg-black/40">
                                        <th className="whitespace-nowrap w-px px-2 py-2" scope="col">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Player 1
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Score
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Player 2
                                        </th>
                                        <th className="whitespace-nowrap px-1 py-2 w-20 text-center font-semibold text-muted-foreground">
                                            Turn
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center font-semibold text-muted-foreground">
                                            Format
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center font-semibold text-muted-foreground">
                                            <span className="hidden sm:inline">Spectators</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleGames.map((game) => {
                                        const isRanked = game.matchmakingType === 'Ranked';
                                        const p1Leading = game.player1Lore > game.player2Lore;
                                        const p2Leading = game.player2Lore > game.player1Lore;

                                        return (
                                            <tr
                                                key={game.id}
                                                className="border-b border-border/40 hover:bg-black/40 transition-colors"
                                            >
                                                {/* Actions */}
                                                <td className="w-px px-2 py-2 align-middle">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-xs"
                                                        disabled={game.isPrivate}
                                                        onClick={() => handleSpectate(game.id)}
                                                    >
                                                        Spectate
                                                    </Button>
                                                </td>

                                                {/* P1 side */}
                                                <td className="px-1 py-2 align-middle">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <RankBadge rankTier={game.player1RankTier} isRanked={isRanked} />
                                                        <span className="hidden sm:inline truncate max-w-[7rem] md:max-w-[9rem] font-medium text-foreground">
                                                            {game.player1Username}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            aria-label="Toggle player names"
                                                            className="cursor-pointer sm:cursor-default flex flex-col items-center bg-transparent border-0 p-0"
                                                            onClick={() => toggleName(game.id)}
                                                        >
                                                            <PlayerAvatar
                                                                avatar={game.player1Avatar}
                                                                role={(game.player1Role as Role) ?? Role.Common}
                                                                size={28}
                                                                borderSize={2}
                                                            />
                                                            {/* Mobile-only revealed name */}
                                                            {expandedNames.has(game.id) && (
                                                                <span className="sm:hidden truncate max-w-[5rem] font-medium text-foreground text-[0.65rem]">
                                                                    {game.player1Username}
                                                                </span>
                                                            )}
                                                        </button>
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
                                                <td className="px-2 py-2 text-center align-middle whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Image
                                                            src="/lorcana/game/Lore.svg"
                                                            alt="lore"
                                                            width={14}
                                                            height={14}
                                                            className="object-contain opacity-80 inline-block"
                                                            aria-hidden
                                                        />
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
                                                        <Image
                                                            src="/lorcana/game/Lore.svg"
                                                            alt="lore"
                                                            width={14}
                                                            height={14}
                                                            className="object-contain opacity-80 inline-block"
                                                            aria-hidden
                                                        />
                                                    </span>
                                                </td>

                                                {/* P2 side (mirrored) */}
                                                <td className="px-1 py-2 align-middle">
                                                    <div className="flex items-center justify-start gap-1.5">
                                                        <div className="flex items-center">
                                                            {game.player2InkColors.length === 0
                                                                ? <InkIcon ink="unknown" />
                                                                : game.player2InkColors.map((ink) => (
                                                                    <InkIcon key={ink} ink={ink} />
                                                                ))
                                                            }
                                                        </div>
                                                        <button
                                                            type="button"
                                                            aria-label="Toggle player names"
                                                            className="cursor-pointer sm:cursor-default flex flex-col items-center bg-transparent border-0 p-0"
                                                            onClick={() => toggleName(game.id)}
                                                        >
                                                            <PlayerAvatar
                                                                avatar={game.player2Avatar}
                                                                role={(game.player2Role as Role) ?? Role.Common}
                                                                size={28}
                                                                borderSize={2}
                                                            />
                                                            {/* Mobile-only revealed name */}
                                                            {expandedNames.has(game.id) && (
                                                                <span className="sm:hidden truncate max-w-[5rem] font-medium text-foreground text-[0.65rem]">
                                                                    {game.player2Username}
                                                                </span>
                                                            )}
                                                        </button>
                                                        <span className="hidden sm:inline truncate max-w-[7rem] md:max-w-[9rem] font-medium text-foreground">
                                                            {game.player2Username}
                                                        </span>
                                                        <RankBadge rankTier={game.player2RankTier} isRanked={isRanked} />
                                                    </div>
                                                </td>

                                                {/* Turn */}
                                                <td className="px-1 py-2 text-center align-middle whitespace-nowrap">
                                                    <span className="inline-flex items-center justify-center rounded-full bg-zinc-800/80 px-2 py-0.5 text-[0.65rem] font-medium text-zinc-300 border border-zinc-700/60">
                                                        Turn {game.turnNumber}
                                                    </span>
                                                </td>

                                                {/* Format */}
                                                <td className="px-3 py-2 text-center align-middle">
                                                    <span className={cn(
                                                        'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[0.65rem] font-medium border',
                                                        isRanked
                                                            ? 'bg-amber-900/40 text-amber-200 border-amber-600/50'
                                                            : 'bg-sky-900/40 text-sky-200 border-sky-600/50'
                                                    )}>
                                                        {buildFormatLabel(game)}
                                                    </span>
                                                </td>

                                                {/* Spectators */}
                                                <td className="px-3 py-2 text-center align-middle whitespace-nowrap">
                                                    {game.spectatorCount > 0 ? (
                                                        <span className="inline-flex items-center justify-center gap-1 text-[0.65rem] text-muted-foreground">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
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
