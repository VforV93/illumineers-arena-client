import React, { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useUser } from '@/app/_contexts/User.context';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { DeckJSON, parseInputAsDeckData } from '@/app/_utils/checkJson';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import FavoriteDeckSelector from '../FavoriteDeckSelector';
import { useFavouriteDeckState } from '@/app/_hooks/useFavouriteDeckState';
import { useCreateDeepTroubleGameMutation } from '@/app/_hooks/queries/useCreateDeepTroubleGameMutation';
import { BotGameApiError } from '@/app/_hooks/data/games';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { useQueue } from '@/app/_contexts/Queue.context';
import { IoLayersOutline } from 'react-icons/io5';

interface IDeepTroubleGameFormProps {
    savedDecks?: StoredDeck[];
    favouriteDeck?: string;
    setFavouriteDeck?: (deckId: string) => void;
}

const DeepTroubleGameForm: React.FC<IDeepTroubleGameFormProps> = ({
    savedDecks: externalSavedDecks,
    favouriteDeck: externalFavouriteDeck,
    setFavouriteDeck: externalSetFavouriteDeck
}) => {
    const router = useRouter();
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

    const [submitting, setSubmitting] = useState(false);
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');

    const { mutate: createDeepTroubleGame } = useCreateDeepTroubleGameMutation();

    const handleDeckManagement = () => router.push('/DeckPage');

    const showError = (title: string, details: IDeckValidationFailures | string | undefined) => {
        setErrorTitle(title);
        setDeckErrorDetails(details);
        setErrorModalOpen(true);
    };

    const handleStart = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        let userDeck;
        if (favouriteDeck) {
            const selectedDeck = savedDecks.find(deck => deck.deckID === favouriteDeck);
            if (selectedDeck?.deckJSON) {
                userDeck = selectedDeck.deckJSON as unknown as DeckJSON;
            }
        }
        if (!userDeck) {
            showError('No Deck Selected', 'Please select a deck.');
            return;
        }

        let deckData = null;
        try {
            const parsedInput = parseInputAsDeckData(userDeck);
            if (parsedInput.type === 'json') {
                deckData = parsedInput.data;
            } else {
                showError('Deck Validation Error', 'Incorrect deck format.');
                return;
            }
        } catch (error) {
            const details = (error instanceof Error && error.message.includes('403'))
                ? { [DeckValidationFailureReason.DeckSetToPrivate]: true }
                : 'Couldn\'t parse deck. Deck is invalid.';
            showError('Deck Validation Error', details);
            return;
        }

        const selectedDeck = favouriteDeck ? savedDecks.find(deck => deck.deckID === favouriteDeck) : undefined;
        const deckID = selectedDeck?.deckID;

        setSubmitting(true);
        createDeepTroubleGame(
            {
                user: getUserPayload(user),
                deck: {
                    deck: deckData?.deck,
                    ...(deckID != null && { deckID }),
                },
            },
            {
                onSuccess: () => router.push('/lobby'),
                onError: (error) => {
                    setSubmitting(false);
                    if (error instanceof BotGameApiError) {
                        showError(error.title, error.errors as IDeckValidationFailures | string);
                    } else {
                        showError('Server Error', `Error creating game. If the issue persists, please let us know in the ${TITLE_LOWER} discord.`);
                    }
                },
            }
        );
    };

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
                Illumineer&apos;s Quest – Deep Trouble
            </h2>
            <p className="text-xs text-muted-foreground leading-snug">
                Cooperative play vs <b>Ursula</b>. 2–4 players race to 20 lore each before Ursula reaches 40.
                Casual only — does not affect stats.
            </p>
            <form onSubmit={handleStart} className="space-y-4">
                <FavoriteDeckSelector
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
                <div className="flex justify-start w-full">
                    <AppButton type="button" variant="secondary" onClick={handleDeckManagement}>
                        <IoLayersOutline className="mr-1 h-4 w-4 shrink-0" />
                        Manage Decks
                    </AppButton>
                </div>

                <AppButton
                    type="submit"
                    disabled={hasActiveGame || isInBackgroundQueue || submitting}
                    className="block mx-auto"
                >
                    {hasActiveGame ? 'Game in Progress' : isInBackgroundQueue ? 'In Queue' : submitting ? 'Starting...' : 'Start Deep Trouble'}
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

export default DeepTroubleGameForm;
