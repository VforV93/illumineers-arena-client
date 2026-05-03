import React, { useState, FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { useUser } from '@/app/_contexts/User.context';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';
import { DeckJSON, parseInputAsDeckData } from '@/app/_utils/checkJson';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import {
    getUserPayload,
} from '@/app/_utils/DeckStorageUtils';
import FavoriteDeckSelector from '../FavoriteDeckSelector';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { useFavouriteDeckState } from '@/app/_hooks/useFavouriteDeckState';
import MatchRulesLabel from '@/app/_components/_sharedcomponents/MatchRulesLabel/MatchRulesLabel';
import { MatchSettingsGroup } from '@/app/_components/_sharedcomponents/MatchSettingsGroup/MatchSettingsGroup';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { useQueue } from '@/app/_contexts/Queue.context';

interface ICreateGameFormProps {
    savedDecks?: StoredDeck[];
    favouriteDeck?: string;
    setFavouriteDeck?: (deckId: string) => void;
}

const CreateGameForm: React.FC<ICreateGameFormProps> = ({
    savedDecks: externalSavedDecks,
    favouriteDeck: externalFavouriteDeck,
    setFavouriteDeck: externalSetFavouriteDeck
}) => {
    const pathname = usePathname();
    const router = useRouter();
    const isCreateGamePath = pathname === '/creategame';
    const { user } = useUser();
    const { data: activeGameData } = useActiveGameQuery();
    const hasActiveGame = activeGameData?.hasActiveGame === true;
    const { isInBackgroundQueue } = useQueue();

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
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');
    const {
        format,
        gamesToWinMode,
        setFormatAndPersist,
        setGamesToWinModeAndPersist,
        formatOptions,
        gamesToWinOptions,
    } = useMatchSettings();

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // Additional State for Non-Creategame Path
    const lobbyName = '';
    // const [lobbyName, setLobbyName] = useState<string>(''); // todo: add this back in when we show public game on homepage
    const privacy = 'Private';
    // const [privacy, setPrivacy] = useState<string>('Public'); // todo: add this back in when we show public game on homepage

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
    const handleCreateGameSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        let userDeck;
        let selectedDeckId: string | undefined;
        if (favouriteDeck) {
            const selectedDeck = savedDecks.find(deck => deck.deckID === favouriteDeck);
            if (selectedDeck?.deckJSON && !deckList) {
                userDeck = selectedDeck.deckJSON as unknown as DeckJSON;
                selectedDeckId = selectedDeck.deckID;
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
                deckData = {
                    deck: parsedInput.data?.deck.map((card: { id: string; internal_name: string; count: number; type: string; variant_card_id?: string }) => ({
                        id: card.id,
                        internalName: card.internal_name,
                        count: card.count,
                        type: card.type,
                        variant_card_id: card.variant_card_id,
                    })),
                    ...(selectedDeckId ? { deckID: selectedDeckId } : {}),
                };
            } else {
                setErrorTitle('Deck Validation Error');
                setDeckErrorDetails('Incorrect deck format or unsupported deckbuilder.');
                setErrorModalOpen(true);
            }
        } catch (error) {
            setDeckErrorDetails(undefined);
            if (error instanceof Error) {
                if (error.message.includes('403')) {
                    setErrorTitle('Deck Validation Error');
                    setDeckErrorDetails({
                        [DeckValidationFailureReason.DeckSetToPrivate]: true,
                    });
                    setErrorModalOpen(true);
                } else if (error.message.includes('Deck not found')) {
                    // Handle the specific 404 error messages from any deck source
                    setErrorTitle('Deck Not Found');
                    setDeckErrorDetails(error.message);
                    setErrorModalOpen(true);
                } else {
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
                isPrivate: privacy === 'Private',
                format,
                gamesToWinMode,
                lobbyName,
            };
            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/create-lobby`,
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
                if (response.status === 403 || response.status === 503) {
                    setErrorTitle(result.title || (response.status === 503 ? 'Maintenance scheduled' : 'Creation not allowed'));
                    setDeckErrorDetails(result.message || 'Action not allowed.');
                    setErrorModalOpen(true);
                    return;
                }

                const errors = result.errors || result.message || {};
                setErrorTitle(result.title || 'Deck Validation Error');
                setDeckErrorDetails(errors);
                setErrorModalOpen(true);
                return;
            }

            // save deck to local storage
            // if (saveDeck && deckData && deckList){
            //     // if(user) {
            //     //     await saveDeckListToServer(deckData, deckList, user);
            //     // }else{
            //     saveDeckListToLocalStorage(deckData, deckList);
            //     //   }
            // }

            setDeckErrorDetails(undefined);
            setErrorTitle('Deck Validation Error');
            router.push('/lobby');
        } catch {
            setDeckErrorDetails(undefined);
            setErrorTitle('Server error');
            setErrorModalOpen(true);
        }
    };

    const styles = {
        formControlStyle: {
            mb: '1rem',
        },
        labelTextStyle: {
            mb: '.5em',
            color: 'white',
        },
        labelTextStyleSecondary: {
            color: '#aaaaaa',
            display: 'inline',
        },
        checkboxStyle: {
            color: '#fff',
            '&.Mui-checked': {
                color: '#fff',
            },
        },
        checkboxAndRadioGroupTextStyle: {
            color: '#fff',
            fontSize: '1em',
        },
        submitButtonStyle: {
            display: 'block',
            ml: 'auto',
            mr: 'auto',
        },
        errorMessageStyle: {
            color: 'var(--initiative-red);',
            mt: '0.5rem'
        },
        errorMessageLink: {
            cursor: 'pointer',
            color: 'var(--selection-red);',
            textDecorationColor: 'var(--initiative-red);',
        },
        manageDecks: {
            mt: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        manageDecksContainer: {
            display: 'flex',
            justifyContent: 'start',
            width: '100%',
            mb: '1rem',
        }
    }
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
                {isCreateGamePath ? 'Choose Your Deck' : 'Create New Private Lobby'}
            </h2>
            {!isCreateGamePath && (
                <MatchRulesLabel variant="lobby" />
            )}
            <form onSubmit={handleCreateGameSubmit} className="space-y-4">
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
                        value={deckLink}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>{
                            setDeckLink(e.target.value);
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

                {/* Additional Fields for Non-Creategame Path */}
                {!isCreateGamePath && (
                    <>
                        {/* <FormControl fullWidth sx={styles.formControlStyle}>
                            <Typography variant="body1" sx={styles.labelTextStyle}>
                                Game Name
                            </Typography>
                            <StyledTextField
                                type="text"
                                value={lobbyName}
                                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    setLobbyName(e.target.value)
                                }
                                placeholder="Game #"
                            />
                        </FormControl> */}

                        {/* Format Selection */}
                        <div className="mb-4 w-full space-y-3">
                            <MatchSettingsGroup
                                format={format as LorcanaGameFormat}
                                onFormatChange={handleChangeFormat}
                                gamesToWinMode={gamesToWinMode as GamesToWinMode}
                                onGamesToWinModeChange={handleChangeGamesToWinMode}
                                gamesNumberAvailable={false}
                            />
                        </div>
                        {/* Privacy Selection */}
                        {/* <FormControl component="fieldset" sx={styles.formControlStyle}>
                            <RadioGroup
                                row
                                value={privacy}
                                onChange={(
                                    e: ChangeEvent<HTMLInputElement>,
                                    value: string
                                ) => setPrivacy(value)}
                            >
                                <FormControlLabel
                                    value="Public"
                                    control={<Radio sx={styles.checkboxStyle} />}
                                    label={
                                        <Typography sx={styles.checkboxAndRadioGroupTextStyle}>
                                            Public
                                        </Typography>
                                    }
                                />
                                <FormControlLabel
                                    value="Private"
                                    control={<Radio sx={styles.checkboxStyle} />}
                                    label={
                                        <Typography sx={styles.checkboxAndRadioGroupTextStyle}>
                                            Private
                                        </Typography>
                                    }
                                />
                            </RadioGroup>
                        </FormControl> */}
                    </>
                )}

                <AppButton type="submit" disabled={hasActiveGame || isInBackgroundQueue} className="block mx-auto">
                    {hasActiveGame ? 'Game in Progress' : isInBackgroundQueue ? 'In Queue' : 'Create Game'}
                </AppButton>
            </form>
            {/* Secondary Card - Instructions (Only for /creategame path) */}
            {isCreateGamePath && (
                <div className="mt-6 space-y-2">
                    <h3 className="text-lg font-semibold text-foreground">
                        Instructions
                    </h3>
                    <p className="text-foreground">
                        Choose a deck, then click &apos;Create&apos; to be taken to the
                        game lobby.
                        <br />
                        <br />
                        Once in the lobby, the player who wins the dice roll chooses who
                        goes first. Then the host can start the game.
                        <br />
                        <br />
                        Have Fun!
                    </p>
                </div>
            )}
            <ErrorModal
                open={errorModalOpen}
                onClose={() => setErrorModalOpen(false)}
                title={errorTitle}
                errors={deckErrorDetails}
            />
        </div>
    );
};

export default CreateGameForm;
