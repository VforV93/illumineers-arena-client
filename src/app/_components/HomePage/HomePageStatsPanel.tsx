'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { Switch } from '@/app/_components/ui/switch';
import { useUser } from '@/app/_contexts/User.context';
import { useQueue } from '@/app/_contexts/Queue.context';
import { useDecksQuery } from '@/app/_hooks/queries/deck/useDecksQuery';
import { useRankingQuery } from '@/app/_hooks/queries/useRankingQuery';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { useFavouriteDeck, LAST_SELECTED_DECK_RANKED_STORAGE_KEY } from '@/app/_hooks/queries/deck/useFavouriteDeck';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import FavoriteDeckSelector from '@/app/_components/_sharedcomponents/FavoriteDeckSelector/FavoriteDeckSelector';
import { MatchSettingsGroup } from '@/app/_components/_sharedcomponents/MatchSettingsGroup/MatchSettingsGroup';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import {
    RankTier,
    getTierLabel,
    TIER_COLORS,
    subTierToRoman,
    type ITierDefinition,
    type IRankingTierConfig,
} from '@/app/_constants/rankingTypes';
import { GamesToWinMode, LorcanaGameFormat, RANKED_LORCANA_GAME_FORMATS } from '@/app/_constants/constants';
import { computeProgress, computeTierBounds, resolveSetName } from '@/app/_utils/rankingUtils';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { parseInputAsDeckData, DeckJSON } from '@/app/_utils/checkJson';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures,
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { TrophyIcon } from 'lucide-react';

// ---------------------------------------------------------------------------
// Sub-component: Tier info section shown when the player has ranking data
// ---------------------------------------------------------------------------

interface TierInfoProps {
    tier: RankTier;
    subTier: number | null;
    points: number;
    winStreak?: number;
    isMasterIllumineer?: boolean;
    masterRank?: number;
    masterTotal?: number;
    tierConfig: IRankingTierConfig | null;
    wins?: number;
    losses?: number;
    draws?: number;
}

interface TierSubRow { subTier: number | null; from: number; to: number | null; winPoints: number; lossPoints: number; canDeRank: boolean }
interface TierGroup { tier: RankTier; rows: TierSubRow[]; winPoints: number; lossPoints: number }

/** Groups tier progression by tier, preserving order */
function buildTierGroups(tierProgression: ITierDefinition[]): TierGroup[] {
    const map = new Map<RankTier, TierSubRow[]>();
    tierProgression.forEach((entry, i) => {
        const next = tierProgression[i + 1];
        const row: TierSubRow = {
            subTier: entry.subTier,
            from: entry.pointsThreshold,
            to: next ? next.pointsThreshold - 1 : null,
            winPoints: entry.winPoints,
            lossPoints: entry.lossPoints,
            canDeRank: entry.canDeRank,
        };
        if (!map.has(entry.tier)) map.set(entry.tier, []);
        map.get(entry.tier)!.push(row);
    });
    return Array.from(map.entries()).map(([tier, rows]) => ({
        tier,
        rows,
        winPoints: rows[0].winPoints,
        lossPoints: rows[0].lossPoints,
    }));
}

const TierInfo: React.FC<TierInfoProps> = ({ tier, subTier, points, winStreak, isMasterIllumineer, masterRank, masterTotal, tierConfig, wins, losses, draws }) => {
    const [rankInfoOpen, setRankInfoOpen] = useState(false);

    const tierGroups = useMemo(
        () => (tierConfig ? buildTierGroups(tierConfig.tierProgression) : []),
        [tierConfig]
    );

    if (!tierConfig) return null;

    const color = TIER_COLORS[tier] ?? '#8B8B8B';
    const label = getTierLabel(tier, subTier);

    const { lowerBound: currentThreshold, upperBound: nextThreshold } = computeTierBounds(points, tierConfig.tierProgression);
    const progress = computeProgress(points, tierConfig.tierProgression);

    // Lower bound: largest threshold <= current points
    let currentThreshold = 0;
    for (let i = tierConfig.tierProgression.length - 1; i >= 0; i--) {
        if (tierConfig.tierProgression[i].pointsThreshold <= points) {
            currentThreshold = tierConfig.tierProgression[i].pointsThreshold;
            break;
        }
    }

    // Win streak — only relevant for streak-eligible tiers
    const hasStreakBonus = tierConfig.tierProgression.some((t) => t.tier === tier && t.hasStreakBonus);
    const effectiveStreak = winStreak ?? 0;

    // Inline streak bonus computation
    let nextWinBonus = 0;
    for (const entry of tierConfig.streakBonuses) {
        if (effectiveStreak + 1 >= entry.consecutiveWins) {
            nextWinBonus = entry.bonusPoints;
        }
    }

    // Lowest streak bonus for the "Win 2 in a row" hint
    const minStreakBonus = tierConfig.streakBonuses.length > 0 ? tierConfig.streakBonuses[0].bonusPoints : 3;

    const renderInterTierBoundary = (groupIndex: number) => {
        const nextGroup = tierGroups[groupIndex + 1];
        if (!nextGroup) return null;
        const boundaryProtected = !nextGroup.rows[0].canDeRank;
        return (
            <div className="flex items-center gap-2 px-2">
                <div className="flex-1 h-px bg-white/10" />
                <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        boundaryProtected ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                    }`}
                >
                    {boundaryProtected
                        ? `Reaching ${nextGroup.tier} protects you from dropping back`
                        : `Reaching ${nextGroup.tier} does not protect you — you can still drop back`}
                </span>
                <div className="flex-1 h-px bg-white/10" />
            </div>
        );
    };

    const renderTierGroupCard = (groupIndex: number) => {
        const { tier: groupTier, rows, winPoints, lossPoints } = tierGroups[groupIndex];
        const tierColor = TIER_COLORS[groupTier];
        const isTierActive = groupTier === tier;
        const groupHasStreakBonus = tierConfig.tierProgression.some((t) => t.tier === groupTier && t.hasStreakBonus);
        return (
            <div
                key={groupTier}
                className="rounded-md px-3 py-2.5 space-y-2"
                style={{
                    backgroundColor: isTierActive ? `${tierColor}15` : 'rgba(255,255,255,0.05)',
                    border: isTierActive ? `1px solid rgba(255,255,255,0.4)` : '1px solid transparent',
                }}
            >
                <div className="flex items-center gap-3">
                    <TierBadge tier={groupTier} subTier={null} size="md" />
                    <span className="text-base font-bold" style={{ color: tierColor }}>
                        {groupTier}
                    </span>
                    {groupHasStreakBonus && (
                        <span
                            title="Win streak enabled"
                            className="text-sm cursor-default select-none"
                            aria-label="Win streak enabled"
                        >
                            🔥
                        </span>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                        <span className="text-xs font-semibold text-emerald-400">+{winPoints} Win</span>
                        <span className="text-xs font-semibold text-rose-400">
                            {lossPoints === 0 ? '±0' : lossPoints} Loss
                        </span>
                        {isTierActive && (
                            <span className="text-[10px] font-semibold text-white/60 uppercase tracking-wide border border-white/20 rounded px-1">
                                Current
                            </span>
                        )}
                    </div>
                </div>
                <div className="space-y-1">
                    {rows.map((row) => {
                        const roman = subTierToRoman(row.subTier);
                        const range = row.to !== null ? `${row.from} – ${row.to} pts` : `${row.from}+ pts`;
                        const isActiveRow = isTierActive && row.subTier === subTier;
                        return (
                            <div
                                key={roman != null ? `${groupTier}-r${roman}` : `${groupTier}-s${row.subTier}`}
                                className="flex items-center gap-2 rounded px-1.5 py-1"
                                style={isActiveRow ? { backgroundColor: `${tierColor}25` } : undefined}
                            >
                                {roman && (
                                    <span
                                        className="text-xs font-semibold w-14 shrink-0"
                                        style={{ color: isActiveRow ? tierColor : 'var(--muted-foreground)' }}
                                    >
                                        Rank {roman}
                                    </span>
                                )}
                                <span className="text-xs text-muted-foreground tabular-nums">{range}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="flex items-center gap-3">
                <TierBadge tier={tier} subTier={subTier} size="lg" rank={isMasterIllumineer ? masterRank : undefined} />
                <div className="flex flex-col flex-1 gap-1">
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">{label}</span>
                        <button
                            type="button"
                            onClick={() => setRankInfoOpen(true)}
                            className="w-[16px] h-[16px] min-w-[16px] p-0 text-[10px] font-bold rounded bg-white/10 text-primary cursor-pointer hover:bg-white/15 leading-none inline-flex items-center justify-center"
                            aria-label="View all rank tiers and point ranges"
                        >
                            ?
                        </button>
                        {isMasterIllumineer && masterRank != null && (
                            <span className="ml-auto text-xs text-muted-foreground">
                                Rank <span className="font-semibold text-amber-300">#{masterRank}</span>
                                {masterTotal != null && <span> of {masterTotal}</span>}
                            </span>
                        )}
                    </div>
                    {isMasterIllumineer ? (
                        <div className="text-[10px] text-muted-foreground">
                            Ranked by MMR among all Master Illumineers
                        </div>
                    ) : (
                        <div className="space-y-0.5">
                            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${progress}%`, backgroundColor: color }}
                                />
                            </div>
                            <div className="relative h-4 mt-0.5">
                                {/* Left: tier lower bound */}
                                <span className="absolute left-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {currentThreshold} pts
                                </span>
                                {/* Floating: current points at bar position */}
                                <span
                                    className="absolute top-0 text-[11px] font-semibold text-foreground leading-none whitespace-nowrap"
                                    style={{
                                        left: `clamp(15%, ${progress}%, 85%)`,
                                        transform: "translateX(-50%)",
                                    }}
                                >
                                    {points} pts
                                </span>
                                {/* Right: next threshold (tier upper bound) */}
                                <span className="absolute right-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {nextThreshold !== null ? `${nextThreshold} pts` : "Master Illumineer"}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Win streak row — only for streak-eligible tiers */}
                    {hasStreakBonus && !isMasterIllumineer && (
                        <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                            {effectiveStreak >= 1 ? (
                                <>
                                    <span title="Win streak">🔥</span>
                                    <span className="font-semibold text-orange-300">
                                        {effectiveStreak} Win Streak
                                    </span>
                                    <span className="text-muted-foreground">—</span>
                                    <span className="text-muted-foreground">
                                        next win:{' '}
                                        <span className="font-semibold text-emerald-400">
                                            +{nextWinBonus} bonus pts
                                        </span>
                                    </span>
                                </>
                            ) : (
                                <span className="text-muted-foreground">
                                    Win 2 in a row for{' '}
                                    <span className="font-semibold text-emerald-400">+{minStreakBonus} bonus pts</span>
                                </span>
                            )}
                        </div>
                    )}

                    {/* Win rate row — only shown when the player has at least 1 game */}
                    {(() => {
                        const w = wins ?? 0;
                        const l = losses ?? 0;
                        const d = draws ?? 0;
                        const total = w + l + d;
                        if (total === 0) return null;
                        const winRate = Math.round((w / total) * 100);
                        return (
                            <div className="flex items-center gap-1.5 text-[11px] mt-0.5 text-muted-foreground">
                                <span className="font-semibold text-emerald-400">{w}W</span>
                                <span>/</span>
                                <span className="font-semibold text-rose-400">{l}L</span>
                                {d > 0 && (
                                    <>
                                        <span>/</span>
                                        <span className="font-semibold text-amber-300">{d}D</span>
                                    </>
                                )}
                                <span>—</span>
                                <span>
                                    Win rate:{' '}
                                    <span className="font-semibold text-foreground">{winRate}%</span>
                                </span>
                            </div>
                        );
                    })()}
                </div>
            </div>

            <AppDialog
                open={rankInfoOpen}
                onOpenChange={setRankInfoOpen}
                title="Rank Tiers"
                description="Points required to reach each rank tier."
                className="min-w-md"
            >
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                    {/* Global rule */}
                    <div className="flex items-start gap-2 rounded-md bg-white/5 px-3 py-2 text-xs text-muted-foreground">
                        <span className="mt-0.5 text-amber-400 shrink-0">★</span>
                        <span>Within the same tier you can always lose sub-ranks — defeats cost you points and can drop you from Rank IV back to Rank I.</span>
                    </div>

                    {tierGroups.map((_, groupIndex) => (
                        <React.Fragment key={tierGroups[groupIndex].tier}>
                            {renderTierGroupCard(groupIndex)}
                            {renderInterTierBoundary(groupIndex)}
                        </React.Fragment>
                    ))}

                    {/* Win streak bonus section */}
                    <div className="rounded-md border border-orange-500/25 bg-orange-500/8 px-3 py-2.5 space-y-1.5">
                        <div className="flex items-center gap-2">
                            <span>🔥</span>
                            <span className="text-sm font-semibold text-foreground">Win Streak Bonuses</span>
                            <span className="text-[10px] text-muted-foreground ml-1">(resets on loss)</span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                            {tierConfig.streakBonuses.map(({ consecutiveWins, bonusPoints }) => (
                                <div key={consecutiveWins} className="flex items-center gap-1.5 text-xs">
                                    <span className="text-orange-300 font-semibold w-16 shrink-0">
                                        {consecutiveWins} wins in a row
                                    </span>
                                    <span className="text-muted-foreground">→</span>
                                    <span className="text-emerald-400 font-semibold">+{bonusPoints} bonus pts</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </AppDialog>
        </>
    );
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const HomePageStatsPanel: React.FC = () => {
    const router = useRouter();
    const { user } = useUser();

    // Decks — use the localStorage-backed hook so the selection persists across games
    const { savedDecks: queriedDecks } = useDecksQuery();
    const savedDecks = queriedDecks ?? [];
    const { favouriteDeck, setFavouriteDeck } = useFavouriteDeck(savedDecks as { deckID: string }[], LAST_SELECTED_DECK_RANKED_STORAGE_KEY);

    // Match settings
    const {
        format: rawFormat,
        gamesToWinMode,
        setFormatAndPersist,
        setGamesToWinModeAndPersist,
    } = useMatchSettings();

    // If the persisted format is not ranked-eligible, silently fall back to Core.
    const format = RANKED_LORCANA_GAME_FORMATS.includes(rawFormat as LorcanaGameFormat)
        ? (rawFormat as LorcanaGameFormat)
        : LorcanaGameFormat.Core;

    // Ranking
    const { ranking, masterRanks, tierConfig, isLoading: rankingLoading } = useRankingQuery();
    const rankingKey = `Ranked:${format}:${gamesToWinMode}`;
    const rankingEntry = ranking?.[rankingKey] ?? null;

    const currentPoints = rankingEntry?.points ?? 0;
    const currentTier = rankingEntry?.tier ?? RankTier.InkInitiate;
    // MI has no sub-tiers — guard against stale DB records that stored subTier: 1.
    // Also use explicit null check (not ??) so a genuine null is preserved.
    const currentSubTier = rankingEntry == null
        ? 1
        : rankingEntry.tier === RankTier.MasterIllumineer
            ? null
            : (rankingEntry.subTier ?? null);

    // Queue context
    const { isInBackgroundQueue, enterBackgroundQueue, declineCooldownRemaining } = useQueue();
    const { data: activeGameData } = useActiveGameQuery();
    const hasActiveGame = activeGameData?.hasActiveGame === true;

    // Season info popover
    const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    const seasonSetName = useMemo(
        () => resolveSetName(tierConfig?.setId ?? null),
        [tierConfig?.setId]
    );
    const seasonFrom = tierConfig?.validFrom ? new Date(tierConfig.validFrom).toLocaleDateString('en-US', dateOptions) : null;
    const seasonTo = tierConfig?.validTo ? new Date(tierConfig.validTo).toLocaleDateString('en-US', dateOptions) : null;

    const [seasonInfoOpen, setSeasonInfoOpen] = useState(false);
    const seasonInfoLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const seasonInfoOpenedByPointerDown = useRef(false);
    const clearSeasonInfoLeave = () => {
        if (seasonInfoLeaveTimer.current) {
            clearTimeout(seasonInfoLeaveTimer.current);
            seasonInfoLeaveTimer.current = null;
        }
    };
    const scheduleSeasonInfoClose = () => {
        clearSeasonInfoLeave();
        seasonInfoLeaveTimer.current = setTimeout(() => {
            setSeasonInfoOpen(false);
            seasonInfoLeaveTimer.current = null;
        }, 200);
    };
    useEffect(() => () => clearSeasonInfoLeave(), []);
    const handleSeasonInfoOpenChange = (open: boolean) => {
        if (!open) {
            clearSeasonInfoLeave();
            seasonInfoOpenedByPointerDown.current = false;
        }
        setSeasonInfoOpen(open);
    };

    // Queue state
    const [queueState, setQueueState] = useState(false);
    const [keepExploring, setKeepExploring] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem('backgroundQueueMode.ranked') === 'true';
    });

    // Error state
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Error');

    const handleChangeFormat = (nextFormat: LorcanaGameFormat) => {
        setFormatAndPersist(nextFormat);
    };

    const handleChangeGamesToWinMode = (mode: GamesToWinMode) => {
        setGamesToWinModeAndPersist(mode);
    };

    const handleJoinRankedQueue = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setQueueState(true);

        // Resolve deck
        let userDeck: string | DeckJSON | undefined;
        if (favouriteDeck) {
            const selectedDeck = savedDecks.find((deck) => deck.deckID === favouriteDeck);
            if (selectedDeck?.deckJSON) {
                userDeck = selectedDeck.deckJSON as unknown as DeckJSON;
            }
        }

        let deckData = null;
        try {
            const parsedInput = parseInputAsDeckData(userDeck ?? '');
            if (parsedInput.type === 'json') {
                deckData = parsedInput.data;
            } else {
                setQueueState(false);
                setErrorTitle('Deck Validation Error');
                setDeckErrorDetails('Incorrect deck format or unsupported deckbuilder.');
                setErrorModalOpen(true);
                return;
            }
        } catch (error) {
            setQueueState(false);
            if (error instanceof Error) {
                if (error.message.includes('403')) {
                    setDeckErrorDetails({ [DeckValidationFailureReason.DeckSetToPrivate]: true });
                } else {
                    setDeckErrorDetails(undefined);
                }
            }
            setErrorTitle('Deck Validation Error');
            setErrorModalOpen(true);
            return;
        }

        try {
            const selectedDeck = favouriteDeck
                ? savedDecks.find((deck) => deck.deckID === favouriteDeck)
                : undefined;
            const deckID = selectedDeck?.deckID;

            const payload = {
                user: getUserPayload(user),
                deck: {
                    deck: deckData?.deck,
                    ...(deckID != null && { deckID }),
                },
                format: format,
                gamesToWinMode,
                matchmakingType: 'Ranked',
            };

            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/enter-queue`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                credentials: 'include',
            });

            const result = await response.json();

            if (!response.ok) {
                const errors = result.errors || {};
                setQueueState(false);
                if (response.status === 403 || response.status === 503) {
                    setErrorTitle(result.title ?? (response.status === 503 ? 'Maintenance scheduled' : 'Matchmaking not allowed'));
                    setDeckErrorDetails(result.message ?? 'Matchmaking not allowed.');
                } else if (response.status === 400) {
                    setErrorTitle('Deck Validation Error');
                    setDeckErrorDetails(errors);
                } else {
                    setErrorTitle(result.title ?? 'Matchmaking Error');
                    setDeckErrorDetails(errors || result.message || 'Server error');
                }
                setErrorModalOpen(true);
                return;
            }

            setDeckErrorDetails(undefined);
            setErrorTitle('Error');
            if (keepExploring) {
                enterBackgroundQueue();
                setQueueState(false);
            } else {
                router.push('/rankedGame');
            }
        } catch {
            setQueueState(false);
            setErrorTitle('Server error');
            setDeckErrorDetails(undefined);
            setErrorModalOpen(true);
        }
    };

    return (
        <AppCard className="h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground">
            <CardContent className="p-6 space-y-4">
                {/* Header — always full opacity */}
                <div className="flex w-full min-h-[2rem] items-center justify-center gap-2 flex-wrap">
                    <TrophyIcon className="w-6 h-6 text-yellow-500 shrink-0" />
                    <h2 className="text-2xl font-semibold text-foreground tracking-widest uppercase text-center">
                        Ranked
                        {tierConfig && (
                            <Popover open={seasonInfoOpen} onOpenChange={handleSeasonInfoOpenChange} modal={false}>
                                <PopoverTrigger asChild>
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        className="ml-2 text-xs font-medium tracking-tight normal-case text-[#FF9800] cursor-help underline decoration-dotted decoration-[#FF9800] underline-offset-2 [text-decoration-skip-ink:none]"
                                        aria-label="View season information"
                                        onPointerDown={() => {
                                            seasonInfoOpenedByPointerDown.current = true;
                                        }}
                                        onPointerEnter={() => {
                                            clearSeasonInfoLeave();
                                            setSeasonInfoOpen(true);
                                        }}
                                        onPointerLeave={() => {
                                            if (seasonInfoOpenedByPointerDown.current) return;
                                            scheduleSeasonInfoClose();
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                setSeasonInfoOpen((o) => !o);
                                            }
                                        }}
                                    >
                                        {seasonSetName || 'Season'}
                                    </span>
                                </PopoverTrigger>
                                <PopoverContent
                                    align="center"
                                    className="max-w-[260px] text-sm"
                                    onPointerEnter={clearSeasonInfoLeave}
                                    onPointerLeave={scheduleSeasonInfoClose}
                                >
                                    <p className="font-semibold text-foreground">
                                        {seasonSetName ? `${seasonSetName} Season` : 'Ranked Season'}
                                    </p>
                                    <p className="text-muted-foreground mt-1">
                                        {seasonFrom && seasonTo
                                            ? `${seasonFrom} → ${seasonTo}`
                                            : 'Season dates not configured.'}
                                    </p>
                                </PopoverContent>
                            </Popover>
                        )}
                    </h2>
                    {!tierConfig?.isActive && !rankingLoading && (
                        <div className="flex w-full basis-full justify-center">
                            <span className="inline-flex items-center justify-center text-[10px] font-semibold tracking-wide text-amber-200/90 border border-amber-400/35 rounded-md px-2 py-0.5 shrink-0">
                                starting soon
                            </span>
                        </div>
                    )}
                </div>
                {/* Body — grayed out when inactive */}
                <div className={!tierConfig?.isActive && !rankingLoading ? 'opacity-50' : undefined}>

                {/* Ranking summary */}
                {rankingLoading || !tierConfig ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-14 w-full rounded-md bg-white/10" />
                        <div className="h-3 w-full rounded-full bg-white/10" />
                    </div>
                ) : (
                    <TierInfo
                        tier={currentTier}
                        subTier={currentSubTier}
                        points={currentPoints}
                        winStreak={rankingEntry?.winStreak}
                        isMasterIllumineer={rankingEntry?.isMasterIllumineer}
                        masterRank={masterRanks?.[rankingKey]?.rank}
                        masterTotal={masterRanks?.[rankingKey]?.total}
                        tierConfig={tierConfig}
                        wins={rankingEntry?.wins}
                        losses={rankingEntry?.losses}
                        draws={rankingEntry?.draws}
                    />
                )}

                {/* Ranked rules note */}
                <p className="text-xs text-muted-foreground leading-snug mt-4">
                    Ranked match against a random opponent of similar skill. Results{' '}
                    <b>affect your ranking</b> and season standings.
                </p>

                {/* Queue form */}
                <form onSubmit={handleJoinRankedQueue} className="space-y-4 mt-4">
                    <FavoriteDeckSelector
                        savedDecks={savedDecks}
                        favouriteDeck={favouriteDeck}
                        setFavouriteDeck={setFavouriteDeck}
                    />
                    <div className="w-full space-y-3">
                        <MatchSettingsGroup
                            format={format as LorcanaGameFormat}
                            onFormatChange={handleChangeFormat}
                            gamesToWinMode={gamesToWinMode as GamesToWinMode}
                            onGamesToWinModeChange={handleChangeGamesToWinMode}
                            gamesNumberAvailable
                            matchmakingType="Ranked"
                        />
                    </div>
                    <div className="flex items-center justify-center gap-4">
                        <AppButton
                        type="submit"
                        disabled={
                            queueState ||
                            !tierConfig?.isActive ||
                            isInBackgroundQueue ||
                            hasActiveGame ||
                            declineCooldownRemaining > 0
                        }
                        className=""
                    >
                            {queueState ? 'Joining queue...' : declineCooldownRemaining > 0 ? `Cooldown: ${declineCooldownRemaining}s…` : 'Join Ranked Queue'}
                        </AppButton>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <Switch
                                checked={keepExploring}
                                onCheckedChange={(newValue) => {
                                    setKeepExploring(newValue);
                                    localStorage.setItem('backgroundQueueMode.ranked', String(newValue));
                                }}
                                aria-label="Keep exploring after joining queue"
                            />
                            <span className="text-xs text-muted-foreground">Keep exploring</span>
                        </label>
                    </div>
                </form>
                </div>
            </CardContent>

            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
        </AppCard>
    );
};

export default HomePageStatsPanel;
