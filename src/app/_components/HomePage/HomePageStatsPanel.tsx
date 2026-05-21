'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import KeepExploringSwitch from '@/app/_components/_sharedcomponents/KeepExploringSwitch/KeepExploringSwitch';
import { useBackgroundQueueMode } from '@/app/_hooks/useBackgroundQueueMode';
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
import { RankedTierSummary } from '@/app/_components/_sharedcomponents/RankedProgressSummary/RankedTierSummary';
import { RankTier } from '@/app/_constants/rankingTypes';
import { GamesToWinMode, LorcanaGameFormat, RANKED_LORCANA_GAME_FORMATS } from '@/app/_constants/constants';
import { resolveSetName } from '@/app/_utils/rankingUtils';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { parseInputAsDeckData, DeckJSON } from '@/app/_utils/checkJson';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures,
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { TrophyIcon } from 'lucide-react';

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
    } = useMatchSettings('ranked');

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
    const [seasonInfoHoverUI, setSeasonInfoHoverUI] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(hover: hover)');
        const sync = () => setSeasonInfoHoverUI(mq.matches);
        sync();
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
    }, []);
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
    const [keepExploring, setKeepExploring] = useBackgroundQueueMode();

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

    const isRankedActive = tierConfig?.isActive === true;
    const isRankedInactive = Boolean(tierConfig) && !isRankedActive && !rankingLoading;

    return (
        <AppCard className="h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground">
            <CardContent className="p-6 space-y-4">
                {/* Header — always full opacity */}
                <div className="flex w-full min-h-[2rem] flex-col items-center justify-center gap-1">
                    <div className="flex min-h-[2rem] w-full items-center justify-center overflow-visible">
                        <h2 className="relative inline-block text-2xl font-semibold text-foreground">
                            <TrophyIcon
                                aria-hidden
                                className="absolute top-1/2 right-full mr-2 size-6 -translate-y-1/2 shrink-0 text-yellow-500"
                            />
                            Ranked
                        </h2>
                    </div>
                    {tierConfig && (
                        <div className="flex w-full justify-center">
                            <Popover open={seasonInfoOpen} onOpenChange={handleSeasonInfoOpenChange} modal={false}>
                                <PopoverTrigger asChild>
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        className={`text-xs font-medium tracking-tight normal-case text-[#FF9800] underline decoration-dotted decoration-[#FF9800] underline-offset-2 [text-decoration-skip-ink:none] ${seasonInfoHoverUI ? 'cursor-help' : 'cursor-pointer'}`}
                                        aria-label="View season information"
                                        onPointerDown={() => {
                                            seasonInfoOpenedByPointerDown.current = true;
                                        }}
                                        {...(seasonInfoHoverUI
                                            ? {
                                                  onPointerEnter: () => {
                                                      clearSeasonInfoLeave();
                                                      setSeasonInfoOpen(true);
                                                  },
                                                  onPointerLeave: () => {
                                                      if (seasonInfoOpenedByPointerDown.current) return;
                                                      scheduleSeasonInfoClose();
                                                  },
                                              }
                                            : {
                                                  onPointerUp: () => {
                                                      seasonInfoOpenedByPointerDown.current = false;
                                                  },
                                              })}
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
                                    {...(seasonInfoHoverUI
                                        ? {
                                              onPointerEnter: clearSeasonInfoLeave,
                                              onPointerLeave: scheduleSeasonInfoClose,
                                          }
                                        : {})}
                                >
                                    <p className="font-semibold text-foreground">
                                        {seasonSetName ? `${seasonSetName} Season` : 'Ranked Season'}
                                    </p>
                                    {isRankedInactive ? (
                                        <p className="text-muted-foreground mt-1">
                                            Ranked matchmaking is not running this season. We plan to bring it back for the next season.
                                        </p>
                                    ) : (
                                        <p className="text-muted-foreground mt-1">
                                            {seasonFrom && seasonTo
                                                ? `${seasonFrom} → ${seasonTo}`
                                                : 'Season dates not configured.'}
                                        </p>
                                    )}
                                </PopoverContent>
                            </Popover>
                        </div>
                    )}
                    {isRankedInactive && (
                        <div className="flex w-full basis-full justify-center">
                            <span className="inline-flex items-center justify-center text-[10px] font-semibold tracking-wide text-amber-200/90 border border-amber-400/35 rounded-md px-2 py-0.5 shrink-0">
                                Not available this season
                            </span>
                        </div>
                    )}
                </div>
                {isRankedInactive && (
                    <p className="text-sm text-center text-amber-200/90 leading-snug">
                        Ranked is paused for now and is expected to return next season. Your rank below is shown for reference only.
                    </p>
                )}
                {/* Body — grayed out when inactive */}
                <div className={isRankedInactive ? 'opacity-50' : undefined}>

                {/* Ranking summary */}
                {rankingLoading || !tierConfig ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-14 w-full rounded-md bg-white/10" />
                        <div className="h-3 w-full rounded-full bg-white/10" />
                    </div>
                ) : (
                    <RankedTierSummary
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
                    {isRankedInactive ? (
                        'Matchmaking and rank updates are disabled until the next ranked season begins.'
                    ) : (
                        <>
                            Ranked match against a random opponent of similar skill. Results{' '}
                            <b>affect your ranking</b> and season standings.
                        </>
                    )}
                </p>

                {/* Queue form */}
               {!isRankedInactive && (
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
                            !isRankedActive ||
                            isInBackgroundQueue ||
                            hasActiveGame ||
                            declineCooldownRemaining > 0
                        }
                        className=""
                    >
                            {queueState ? 'Joining queue...' : declineCooldownRemaining > 0 ? `Cooldown: ${declineCooldownRemaining}s…` : 'Join Ranked Queue'}
                        </AppButton>
                        <KeepExploringSwitch
                            checked={keepExploring}
                            onCheckedChange={setKeepExploring}
                            disabled={hasActiveGame || queueState || isInBackgroundQueue || declineCooldownRemaining > 0}
                        />
                    </div>
                </form>
                )}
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
