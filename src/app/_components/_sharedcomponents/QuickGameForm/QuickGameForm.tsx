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
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';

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
    const { data: ongoingGamesData } = useOngoingGamesQuery();
    const playersInQueue = ongoingGamesData?.queueLengths?.[0]?.length ?? 0;

    // Use external props if provided, otherwise use internal state
    const savedDecks = externalSavedDecks || [];
    const [internalFavouriteDeck, setInternalFavouriteDeck] = useState<string>('');
    const rawFavouriteDeck = externalFavouriteDeck !== undefined ? externalFavouriteDeck : internalFavouriteDeck;
    // Only use the favouriteDeck value if it exists in savedDecks to avoid MUI Select out-of-range warning
    const favouriteDeck = savedDecks.some(deck => deck.deckID === rawFavouriteDeck) ? rawFavouriteDeck : '';
    const setFavouriteDeck = externalSetFavouriteDeck || setInternalFavouriteDeck;

    // Common State
    const [deckList] = useState<string>('');
    const [queueState, setQueueState] = useState<boolean>(false)

    const formatOptions = Object.values(LorcanaGameFormat);
    const rawFormat = typeof window !== 'undefined'
        ? localStorage.getItem('format') || LorcanaGameFormat.Constructed
        : LorcanaGameFormat.Constructed;
    const savedFormat = Object.values(LorcanaGameFormat).includes(rawFormat as LorcanaGameFormat)
        ? rawFormat
        : LorcanaGameFormat.Constructed;
    const [format, setFormat] = useState<string>(savedFormat);

    const gamesToWinOptions = Object.values(GamesToWinMode);
    const rawGamesToWin = (typeof window !== 'undefined'
        ? (localStorage.getItem('gamesToWinMode') as GamesToWinMode)
        : GamesToWinMode.BestOfOne) || GamesToWinMode.BestOfOne;
    const savedGamesToWin = gamesToWinOptions.includes(rawGamesToWin)
        ? rawGamesToWin
        : GamesToWinMode.BestOfOne;
    const [gamesToWinMode, setGamesToWinMode] = useState<GamesToWinMode>(savedGamesToWin);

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

    const handleChangeFormat = (format: LorcanaGameFormat) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('format', format);
        }
        setFormat(format);
    };

    const handleChangeGamesToWinMode = (mode: GamesToWinMode) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('gamesToWinMode', mode);
        }
        setGamesToWinMode(mode);
    };

    // Handle Create Game Submission
    const handleJoinGameQueue = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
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
            const payload = {
                user: getUserPayload(user),
                deck: deckData,
                format,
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
            router.push('/quickGame');
        } catch {
            setQueueState(false);
            setDeckErrorSummary('Error creating game.');
            setDeckErrorDetails(undefined);
            setErrorTitle('Server error');
            setErrorModalOpen(true);
        }
    };

    const formatSelectOptions = formatOptions.map((fmt) => ({
        value: fmt,
        label: FormatLabels[fmt] || fmt,
    }));
    const gamesToWinSelectOptions = gamesToWinOptions.map((mode) => ({
        value: mode,
        label: mode === GamesToWinMode.BestOfThree ? 'Best of Three' : 'Best of One',
    }));

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
                Join Matchmaking Queue
            </h2>
            <form onSubmit={handleJoinGameQueue} className="space-y-4">
                <FavoriteDeckSelector
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
                <div className="flex justify-start w-full mb-4">
                    <AppButton
                        type="button"
                        variant="secondary"
                        onClick={handleDeckManagement}
                        className="mt-4"
                    >
                        Manage&nbsp;Decks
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
                    <AppSelect
                        value={format}
                        onValueChange={(value) => handleChangeFormat(value as LorcanaGameFormat)}
                        placeholder="Format"
                        options={formatSelectOptions}
                    />
                    <AppSelect
                        value={gamesToWinMode}
                        onValueChange={(value) => handleChangeGamesToWinMode(value as GamesToWinMode)}
                        placeholder="Match length"
                        options={gamesToWinSelectOptions}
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

                <AppButton type="submit" disabled={queueState} className="block mx-auto">
                    {queueState ? 'Queueing...' : 'Join Queue'}
                </AppButton>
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
