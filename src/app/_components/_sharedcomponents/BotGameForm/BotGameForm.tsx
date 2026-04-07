import React, { FormEvent, useState } from 'react';
import Image from 'next/image';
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

const INK_ICON_URL = (color: string) => `/lorcana/inks/${color}.svg`;

interface IBotOpponent {
    value: string;
    name: string;
    avatar: string;
    colors: string[];
    description: string;
}

const BOT_OPPONENTS: IBotOpponent[] = [
    {
        value: 'Ursula',
        name: 'Ursula',
        avatar: 'legendary/profile-18',
        colors: ['amethyst', 'amber'],
        description: 'Questing midrange. Builds a wide board and races to 20 lore with Pocahontas.',
    },
    {
        value: 'Scar',
        name: 'Scar',
        avatar: 'legendary/profile-3',
        colors: ['amber', 'ruby'],
        description: 'Control midrange. Removes threats with big characters like Maleficent and the Headless Horseman.',
    },
];

interface IBotGameFormProps {
    savedDecks?: StoredDeck[];
    favouriteDeck?: string;
    setFavouriteDeck?: (deckId: string) => void;
}

const BotGameForm: React.FC<IBotGameFormProps> = ({
    savedDecks: externalSavedDecks,
    favouriteDeck: externalFavouriteDeck,
    setFavouriteDeck: externalSetFavouriteDeck
}) => {
    const router = useRouter();
    const { user } = useUser();

    const {
        savedDecks,
        favouriteDeck,
        setFavouriteDeck,
    } = useFavouriteDeckState({
        savedDecks: externalSavedDecks,
        externalFavouriteDeck,
        externalSetFavouriteDeck,
    });

    const [botOpponent, setBotOpponent] = useState('Ursula');
    const [submitting, setSubmitting] = useState(false);
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');

    const handleDeckManagement = () => {
        router.push('/DeckPage');
    };

    const handleStartBotGame = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);

        let userDeck;
        if (favouriteDeck) {
            const selectedDeck = savedDecks.find(deck => deck.deckID === favouriteDeck);
            if (selectedDeck?.deckJSON) {
                userDeck = selectedDeck.deckJSON as unknown as DeckJSON;
            }
        }

        if (!userDeck) {
            setSubmitting(false);
            setDeckErrorDetails('Please select a deck.');
            setErrorTitle('No Deck Selected');
            setErrorModalOpen(true);
            return;
        }

        let deckData = null;
        try {
            const parsedInput = parseInputAsDeckData(userDeck);
            if (parsedInput.type === 'json') {
                deckData = parsedInput.data;
            } else {
                setSubmitting(false);
                setDeckErrorDetails('Incorrect deck format.');
                setErrorTitle('Deck Validation Error');
                setErrorModalOpen(true);
                return;
            }
        } catch (error) {
            setSubmitting(false);
            if (error instanceof Error && error.message.includes('403')) {
                setDeckErrorDetails({
                    [DeckValidationFailureReason.DeckSetToPrivate]: true,
                });
            } else {
                setDeckErrorDetails('Couldn\'t parse deck. Deck is invalid.');
            }
            setErrorTitle('Deck Validation Error');
            setErrorModalOpen(true);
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
                botOpponent,
            };

            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/create-bot-game`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                credentials: 'include',
            });

            const result = await response.json();

            if (!response.ok) {
                setSubmitting(false);
                const errors = result.errors || {};
                if (response.status === 403 || response.status === 503) {
                    setDeckErrorDetails(result.message || 'Game creation not allowed.');
                    setErrorTitle(result.title || 'Game creation not allowed');
                } else if (response.status === 400) {
                    setDeckErrorDetails(errors);
                    setErrorTitle('Deck Validation Error');
                } else {
                    setDeckErrorDetails(errors || result.message || 'Server error');
                    setErrorTitle(result.title || 'Error');
                }
                setErrorModalOpen(true);
                return;
            }

            router.push('/GameBoard');
        } catch {
            setSubmitting(false);
            setDeckErrorDetails(`Error creating game. If the issue persists, please let us know in the ${TITLE_LOWER} discord.`);
            setErrorTitle('Server Error');
            setErrorModalOpen(true);
        }
    };

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
                Play vs Bot
            </h2>
            <p className="text-xs text-muted-foreground leading-snug">
                Practice against an AI opponent. Bot games are <b>casual only</b> and do not affect your stats.
            </p>
            <form onSubmit={handleStartBotGame} className="space-y-4">
                <FavoriteDeckSelector
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
                <div className="flex justify-start w-full">
                    <AppButton
                        type="button"
                        variant="secondary"
                        onClick={handleDeckManagement}
                    >
                        Manage Decks
                    </AppButton>
                </div>

                {/* Opponent selector */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Choose Opponent</label>
                    <div className="flex flex-col gap-2 mt-2">
                        {BOT_OPPONENTS.map((opp) => {
                            const selected = botOpponent === opp.value;
                            return (
                                <button
                                    key={opp.value}
                                    type="button"
                                    onClick={() => setBotOpponent(opp.value)}
                                    className={[
                                        'flex items-start gap-3 w-full rounded-md border px-3 py-2 text-left transition-colors',
                                        selected
                                            ? 'border-primary bg-primary/10'
                                            : 'border-border bg-background/30 hover:bg-background/50',
                                    ].join(' ')}
                                >
                                    {/* Avatar */}
                                    <div className="flex-shrink-0 overflow-hidden rounded-full border-2 border-border w-10 h-10">
                                        <img
                                            src={`/lorcana/avatar/${opp.avatar}.webp`}
                                            alt={opp.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        {/* Ink colors + name row */}
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <div className="flex items-center gap-0.5">
                                                {opp.colors.map((color) => (
                                                    <Image
                                                        key={color}
                                                        src={INK_ICON_URL(color)}
                                                        alt={color}
                                                        title={color.charAt(0).toUpperCase() + color.slice(1)}
                                                        width={20}
                                                        height={20}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-sm font-semibold text-foreground">{opp.name}</span>
                                        </div>
                                        {/* Description */}
                                        <p className="text-xs text-muted-foreground leading-snug mt-0.5">
                                            {opp.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <AppButton type="submit" disabled={submitting} className="block mx-auto">
                    {submitting ? 'Starting...' : 'Start Game'}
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

export default BotGameForm;
