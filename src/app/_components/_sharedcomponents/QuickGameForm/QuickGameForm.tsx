import React, { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { useUser } from '@/app/_contexts/User.context';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { FormatLabels, GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';
import { DeckJSON, parseInputAsDeckData } from '@/app/_utils/checkJson';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import {
    getUserPayload,
} from '@/app/_utils/DeckStorageUtils';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import FavoriteDeckSelector from '../FavoriteDeckSelector';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { useFavouriteDeckState } from '@/app/_hooks/useFavouriteDeckState';
import MatchRulesLabel from '@/app/_components/_sharedcomponents/MatchRulesLabel/MatchRulesLabel';
import { MatchSettingsGroup } from '@/app/_components/_sharedcomponents/MatchSettingsGroup/MatchSettingsGroup';
import { Switch } from '@/app/_components/ui/switch';
import { useQueue } from '@/app/_contexts/Queue.context';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';

interface IQuickGameFormProps {
    format?: string | null;
    setFormat?: (format: string) => void;
    savedDecks?: StoredDeck[];
    favouriteDeck?: string;
    setFavouriteDeck?: (deckId: string) => void;
}

const QuickGameForm: React.FC<IQuickGameFormProps> = ({
    savedDecks: externalSavedDecks,
    favouriteDeck: externalFavouriteDeck,
    setFavouriteDeck: externalSetFavouriteDeck
}) => {
    const router = useRouter();
    const { user } = useUser();
    const { isInBackgroundQueue, enterBackgroundQueue, declineCooldownRemaining } = useQueue();
    const { data: activeGameData } = useActiveGameQuery();
    const hasActiveGame = activeGameData?.hasActiveGame === true;

    const {
        savedDecks,
        favouriteDeck,
        setFavouriteDeck,
    } = useFavouriteDeckState({
        savedDecks: externalSavedDecks,
        externalFavouriteDeck,
        externalSetFavouriteDeck,
    });

    // Common State
    const [deckList] = useState<string>('');
    const [queueState, setQueueState] = useState<boolean>(false);
    const [backgroundMode, setBackgroundMode] = useState<boolean>(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('backgroundQueueMode') === 'true';
        }
        return false;
    });

    const handleBackgroundModeChange = (checked: boolean) => {
        setBackgroundMode(checked);
        localStorage.setItem('backgroundQueueMode', String(checked));
    };

    const {
        format,
        gamesToWinMode,
        setFormatAndPersist,
        setGamesToWinModeAndPersist,
        formatOptions,
        gamesToWinOptions,
    } = useMatchSettings();

    // error states
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    // For a short, user-friendly error message
    const [, setDeckErrorSummary] = useState<string | null>(null);
    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');
    // Timer ref for clearing the inline text after 5s

    const handleDeckManagement = () => {
        router.push('/DeckPage');
    }

    const handleChangeFormat = (nextFormat: LorcanaGameFormat) => {
        setFormatAndPersist(nextFormat);
    };

    const handleChangeGamesToWinMode = (mode: GamesToWinMode) => {
        setGamesToWinModeAndPersist(mode);
    };

    // Handle Create Game Submission
    const handleJoinGameQueue = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (declineCooldownRemaining > 0) return;
        setQueueState(true);
        let userDeck;
        if (favouriteDeck) {
            const selectedDeck = savedDecks.find(deck => deck.deckID === favouriteDeck);
            if (selectedDeck?.deckJSON && !deckList) {
                userDeck = selectedDeck.deckJSON as unknown as DeckJSON;
            } else {
                userDeck = deckList;
            }
        } else {
            userDeck = deckList;
        }
        let deckData = null
        try {
            const parsedInput = parseInputAsDeckData(userDeck);

            if (parsedInput.type === 'json') {
                deckData = parsedInput.data
            } else {
                setQueueState(false);
                setDeckErrorSummary('Couldn\'t import. Deck is invalid or unsupported deckbuilder');
                setDeckErrorDetails('Incorrect deck format or unsupported deckbuilder.');
                setErrorModalOpen(true);
                return;
            }
        } catch (error) {
            setQueueState(false);
            setDeckErrorDetails(undefined);
            if (error instanceof Error) {
                if (error.message.includes('403')) {
                    setDeckErrorSummary('Couldn\'t import. The deck is set to private');
                    setDeckErrorDetails({
                        [DeckValidationFailureReason.DeckSetToPrivate]: true,
                    });
                    setErrorTitle('Deck Validation Error');
                    setErrorModalOpen(true);
                } else {
                    setDeckErrorSummary('Couldn\'t import. Deck is invalid.');
                    setErrorTitle('Deck Validation Error');
                    setErrorModalOpen(true);
                }
            }
            return;
        }
        try {
            const selectedDeck = favouriteDeck ? savedDecks.find(deck => deck.deckID === favouriteDeck) : undefined;
            const deckID = selectedDeck?.deckID;
            const payload = {
                user: getUserPayload(user),
                deck: {
                    deck: deckData?.deck,
                    ...(deckID != null && { deckID }),
                },
                format: format,
                gamesToWinMode,
            };
            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/enter-queue`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                    credentials: 'include'
                }
            );
            const result = await response.json();
            // Post-decline cooldown is a normal outcome (server returns 200, not 4xx).
            if (
                response.ok &&
                result?.success === false &&
                result.code === 'DECLINE_COOLDOWN' &&
                typeof result.cooldownRemaining === 'number'
            ) {
                setQueueState(false);
                const declineKey = 'queueDeclineTime';
                const declineWindowSec = 15;
                sessionStorage.setItem(
                    declineKey,
                    String(Date.now() - (declineWindowSec - result.cooldownRemaining) * 1000)
                );
                return;
            }
            if (!response.ok) {
                const errors = result.errors || {};
                if (response.status === 403 || response.status === 503) {
                    setQueueState(false);
                    setDeckErrorSummary(result.message || 'Matchmaking not allowed.');
                    setErrorTitle(result.title || (response.status === 503 ? 'Maintenance scheduled' : 'Matchmaking not allowed'));
                    setDeckErrorDetails(result.message || 'Matchmaking not allowed.');
                    setErrorModalOpen(true);
                    return;
                } else if (response.status === 400) {
                    setQueueState(false);
                    setDeckErrorSummary('Couldn\'t import. Deck is invalid.');
                    setDeckErrorDetails(errors);
                    setErrorTitle('Deck Validation Error');
                    setErrorModalOpen(true);
                } else {
                    setQueueState(false);
                    setDeckErrorSummary(`Server error, please try again. If the issue persists, please let us know in the ${TITLE_LOWER} discord.`);
                    setDeckErrorDetails(errors || result.message || 'Server error');
                    setErrorTitle(result.title || 'Matchmaking Error');
                    setErrorModalOpen(true);
                }
                return
            }
            // Save the deck if needed
            // if (saveDeck && deckData && userDeck) {
            //     // if(user) {
            //     //     await saveDeckToServer(deckData, deckList, user);
            //     // }else{
            //     saveDeckListToLocalStorage(deckData, deckList);
            //     // }
            // }

            setDeckErrorSummary(null);
            setDeckErrorDetails(undefined);
            setErrorTitle('Deck Validation Error');

            if (backgroundMode) {
                enterBackgroundQueue();
                setQueueState(false);
            } else {
                router.push('/quickGame');
            }
        } catch {
            setQueueState(false);
            setDeckErrorSummary('Error creating game.');
            setDeckErrorDetails(undefined);
            setErrorTitle('Server error');
            setErrorModalOpen(true);
        }
    };

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
                Join Matchmaking Queue
            </h2>
            <MatchRulesLabel variant="quick" />
            <form onSubmit={handleJoinGameQueue} className="space-y-4">
                <FavoriteDeckSelector
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
                <div className="flex justify-start w-full mb-8">
                    <AppButton
                        type="button"
                        variant="secondary"
                        onClick={handleDeckManagement}
                    >
                        Manage Decks
                    </AppButton>
                </div>
                {/* Deck Link Input */}
                {/* <FormControl fullWidth sx={styles.formControlStyle}>
                    <Box sx={styles.labelTextStyle}>
                        <Link href="https://www.swustats.net/" target="_blank" sx={{ color: 'lightblue' }}>
                            SWU Stats
                        </Link>{' '}
                        /{' '}
                        <Link href="https://www.swudb.com/" target="_blank" sx={{ color: 'lightblue' }}>
                            SWUDB
                        </Link>{' '}
                        /{' '}
                        <Link href="https://sw-unlimited-db.com/" target="_blank" sx={{ color: 'lightblue' }}>
                            SW-Unlimited-DB
                        </Link>{' '}
                        Deck Link{' '}
                        <br />
                        OR paste deck JSON directly
                    </Box>
                    <StyledTextField
                        type="text"
                        value={deckList}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            setDeckList(e.target.value);
                            setDeckErrorSummary(null);
                            setDeckErrorDetails(undefined);
                        }}
                    />
                    {deckErrorSummary && (
                        <Typography variant={'body1'} sx={styles.errorMessageStyle}>
                            {deckErrorSummary}{' '}
                            <Link
                                sx={styles.errorMessageLink}
                                onClick={() => setErrorModalOpen(true)}
                            >Details
                            </Link>
                        </Typography>
                    )}
                </FormControl> */}

                <div className="mb-4 w-full space-y-3">
                    <MatchSettingsGroup
                        format={format as LorcanaGameFormat}
                        onFormatChange={handleChangeFormat}
                        gamesToWinMode={gamesToWinMode as GamesToWinMode}
                        onGamesToWinModeChange={handleChangeGamesToWinMode}
                        gamesNumberAvailable
                        matchmakingType="Quick"
                    />
                </div>

                {/* Save Deck To Favourites Checkbox */}
                {/* <FormControlLabel
                    sx={{ mb: '1rem' }}
                    control={
                        <Checkbox
                            sx={styles.checkboxStyle}
                            checked={saveDeck}
                            onChange={(
                                e: ChangeEvent<HTMLInputElement>,
                                checked: boolean
                            ) => setSaveDeck(checked)}
                        />
                    }
                    label={
                        <Typography sx={styles.checkboxAndRadioGroupTextStyle}>
                            Save Deck List
                        </Typography>
                    }
                /> */}

                <div className="flex items-center justify-center gap-3">
                    <AppButton type="submit" disabled={hasActiveGame || queueState || isInBackgroundQueue || declineCooldownRemaining > 0} className="block">
                        {hasActiveGame
                            ? 'Game in Progress'
                            : isInBackgroundQueue
                                ? 'In Queue...'
                                : declineCooldownRemaining > 0
                                    ? `Cooldown: ${declineCooldownRemaining}s…`
                                    : queueState
                                        ? 'Queueing...'
                                        : 'Join Queue'}
                    </AppButton>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                        <Switch
                            checked={backgroundMode}
                            onCheckedChange={handleBackgroundModeChange}
                            disabled={hasActiveGame || queueState || isInBackgroundQueue || declineCooldownRemaining > 0}
                            className=""
                        />
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                            Keep exploring
                        </span>
                    </label>
                </div>
            </form>
            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
        </div>
    );
};

export default QuickGameForm;
