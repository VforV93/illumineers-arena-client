'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useUser } from '@/app/_contexts/User.context';
import { useDecksQuery } from '@/app/_hooks/queries/deck/useDecksQuery';
import { useRankingQuery } from '@/app/_hooks/queries/useRankingQuery';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { useFavouriteDeck, LAST_SELECTED_DECK_RANKED_STORAGE_KEY } from '@/app/_hooks/queries/deck/useFavouriteDeck';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import FavoriteDeckSelector from '@/app/_components/_sharedcomponents/FavoriteDeckSelector/FavoriteDeckSelector';
import { MatchSettingsGroup } from '@/app/_components/_sharedcomponents/MatchSettingsGroup/MatchSettingsGroup';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import {
    RankTier,
    getTierLabel,
    getNextTierThreshold,
    TIER_COLORS,
    TIER_THRESHOLDS,
} from '@/app/_constants/rankingTypes';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { parseInputAsDeckData, DeckJSON } from '@/app/_utils/checkJson';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures,
} from '@/app/_validators/DeckValidation/DeckValidationTypes';

// ---------------------------------------------------------------------------
// Tier progress helpers
// ---------------------------------------------------------------------------

function computeProgress(currentPoints: number): number {
    const nextThreshold = getNextTierThreshold(currentPoints);
    if (nextThreshold === null) return 100;
    // Find the threshold of the current tier/sub-tier bracket
    let currentThreshold = 0;
    for (let i = TIER_THRESHOLDS.length - 1; i >= 0; i--) {
        if (TIER_THRESHOLDS[i].pointsThreshold <= currentPoints) {
            currentThreshold = TIER_THRESHOLDS[i].pointsThreshold;
            break;
        }
    }
    const span = nextThreshold - currentThreshold;
    if (span <= 0) return 100;
    return Math.min(100, ((currentPoints - currentThreshold) / span) * 100);
}

// ---------------------------------------------------------------------------
// Sub-component: Tier info section shown when the player has ranking data
// ---------------------------------------------------------------------------

interface TierInfoProps {
    tier: RankTier;
    subTier: number | null;
    points: number;
    isMasterIllumineer?: boolean;
    masterRank?: number;
    masterTotal?: number;
}

const TierInfo: React.FC<TierInfoProps> = ({ tier, subTier, points, isMasterIllumineer, masterRank, masterTotal }) => {
    const color = TIER_COLORS[tier] ?? '#8B8B8B';
    const nextThreshold = getNextTierThreshold(points);
    const progress = computeProgress(points);
    const label = getTierLabel(tier, subTier);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
                <TierBadge tier={tier} subTier={subTier} size="lg" />
                <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">{label}</span>
                    {isMasterIllumineer && masterRank != null ? (
                        <span className="text-xs text-muted-foreground">
                            Rank <span className="font-semibold text-amber-300">#{masterRank}</span>
                            {masterTotal != null && <span> of {masterTotal}</span>}
                        </span>
                    ) : (
                        <span className="text-xs text-muted-foreground">{points} pts</span>
                    )}
                </div>
            </div>
            {/* Progress bar — hidden for Master Illumineer, show rank info instead */}
            {isMasterIllumineer ? (
                <div className="text-[10px] text-muted-foreground text-center">
                    Ranked by MMR among all Master Illumineers
                </div>
            ) : (
                <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${progress}%`, backgroundColor: color }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>{points} pts</span>
                        {nextThreshold !== null ? (
                            <span>{nextThreshold} pts</span>
                        ) : (
                            <span>Master Illumineer</span>
                        )}
                    </div>
                </div>
            )}
        </div>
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
        format,
        gamesToWinMode,
        setFormatAndPersist,
        setGamesToWinModeAndPersist,
    } = useMatchSettings();

    // Ranking
    const { ranking, masterRanks, isLoading: rankingLoading } = useRankingQuery();
    const rankingKey = `Ranked:${format}:${gamesToWinMode}`;
    const rankingEntry = ranking?.[rankingKey] ?? null;

    const currentPoints = rankingEntry?.points ?? 0;
    const currentTier = rankingEntry?.tier ?? RankTier.InkInitiate;
    const currentSubTier = rankingEntry?.subTier ?? 1;

    // Queue state
    const [queueState, setQueueState] = useState(false);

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
            router.push('/quickGame');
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
                {/* Header */}
                <h2 className="text-2xl font-semibold text-foreground">
                    Ranked Matches
                </h2>

                {/* Ranking summary */}
                {rankingLoading ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-14 w-full rounded-md bg-white/10" />
                        <div className="h-3 w-full rounded-full bg-white/10" />
                    </div>
                ) : (
                    <TierInfo
                        tier={currentTier}
                        subTier={currentSubTier}
                        points={currentPoints}
                        isMasterIllumineer={rankingEntry?.isMasterIllumineer}
                        masterRank={masterRanks?.[rankingKey]?.rank}
                        masterTotal={masterRanks?.[rankingKey]?.total}
                    />
                )}

                {/* Ranked rules note */}
                <p className="text-xs text-muted-foreground leading-snug">
                    Ranked match against a random opponent of similar skill. Results{' '}
                    <b>affect your ranking</b> and season standings.
                </p>

                {/* Queue form */}
                <form onSubmit={handleJoinRankedQueue} className="space-y-4">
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
                    <AppButton type="submit" disabled={queueState} className="block mx-auto">
                        {queueState ? 'Joining queue...' : 'Join Ranked Queue'}
                    </AppButton>
                </form>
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
