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
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import FavoriteDeckSelector from '../FavoriteDeckSelector';
import { useFavouriteDeckState } from '@/app/_hooks/useFavouriteDeckState';
import { useCreateBotGameMutation } from '@/app/_hooks/queries/useCreateBotGameMutation';
import { BotGameApiError } from '@/app/_hooks/data/games';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { useQueue } from '@/app/_contexts/Queue.context';
import { IoLayersOutline } from 'react-icons/io5';
import { getBotLocalAvatarPublicHref } from '@/app/_utils/botLocalAvatar';
import { Popover, PopoverAnchor, PopoverContent } from '@/app/_components/ui/popover';

const INK_ICON_URL = (color: string) => `/lorcana/inks/${color}.svg`;

interface IBotOpponent {
    value: string;
    name: string;
    colors: string[];
    description: string;
}

const BOT_OPPONENTS: IBotOpponent[] = [
    {
        value: 'Ursula',
        name: 'Ursula',
        colors: ['amber','amethyst'],
        description: 'Questing midrange. Builds a wide board and races to 20 lore with Pocahontas.',
    },

    {
        value: 'Scar',
        name: 'Scar',
        colors: ['amber', 'ruby'],
        description: 'Control midrange. Removes threats with big characters like Maleficent and the Headless Horseman.',
    },

    {
        value: 'The Queen',
        name: 'The Queen',
        colors: ['amber', 'emerald'],
        description: 'Amber–emerald midrange. Lady and Tramp curve into Webby and The Queen for lore pressure.',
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

    const [botOpponent, setBotOpponent] = useState('Ursula');
    /** Which opponent chip has the description popover open (toggle on repeat click). */
    const [detailsOpenFor, setDetailsOpenFor] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');

    const { mutate: createBotGame } = useCreateBotGameMutation();

    const handleDeckManagement = () => {
        router.push('/DeckPage');
    };

    const showError = (title: string, details: IDeckValidationFailures | string | undefined) => {
        setErrorTitle(title);
        setDeckErrorDetails(details);
        setErrorModalOpen(true);
    };

    const handleStartBotGame = (event: FormEvent<HTMLFormElement>) => {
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
        createBotGame(
            {
                user: getUserPayload(user),
                deck: {
                    deck: deckData?.deck,
                    ...(deckID != null && { deckID }),
                },
                botOpponent,
            },
            {
                onSuccess: () => router.push('/GameBoard'),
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
                        <IoLayersOutline className="mr-1 h-4 w-4 shrink-0" />
                        Manage Decks
                    </AppButton>
                </div>

                {/* Opponent selector — one row; deck summary in popover */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Choose opponent</label>
                    <div className="mt-2 flex w-full flex-nowrap justify-center gap-3 overflow-x-auto pb-2 pt-0.5 [scrollbar-width:thin]">
                        {BOT_OPPONENTS.map((opp) => {
                            const selected = botOpponent === opp.value;
                            const avatarSrc =
                                getBotLocalAvatarPublicHref(opp.value) ?? '/lorcana/avatar/profile-empty.webp';
                            return (
                                <Popover
                                    key={opp.value}
                                    open={detailsOpenFor === opp.value}
                                    onOpenChange={(open) => {
                                        if (!open) {
                                            setDetailsOpenFor(null);
                                        }
                                    }}
                                >
                                    <PopoverAnchor asChild>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setBotOpponent(opp.value);
                                                setDetailsOpenFor((prev) =>
                                                    prev === opp.value ? null : opp.value
                                                );
                                            }}
                                            aria-expanded={detailsOpenFor === opp.value}
                                            aria-label={`${selected ? 'Selected: ' : ''}${opp.name}. Click for deck summary.`}
                                            className={[
                                                'flex w-[5.75rem] shrink-0 flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-center transition-colors',
                                                selected ? 'bg-primary/10 border-primary' : 'hover:bg-background/50',
                                            ].join(' ')}
                                        >
                                            <span
                                                className="relative block h-[3.25rem] w-[3.25rem] overflow-hidden rounded-full border-2 shrink-0"
                                                style={{ borderColor: roles_colors[Role.Bot] }}
                                            >
                                                <Image
                                                    src={avatarSrc}
                                                    alt=""
                                                    width={52}
                                                    height={52}
                                                    className="h-full w-full object-cover"
                                                />
                                            </span>
                                            <span className="flex items-center justify-center gap-0.5">
                                                {opp.colors.map((color) => (
                                                    <Image
                                                        key={color}
                                                        src={INK_ICON_URL(color)}
                                                        alt={color}
                                                        title={color.charAt(0).toUpperCase() + color.slice(1)}
                                                        width={16}
                                                        height={16}
                                                    />
                                                ))}
                                            </span>
                                            <span className="line-clamp-2 min-h-[2lh] px-0.5 text-xs font-semibold leading-tight text-foreground">
                                                {opp.name}
                                            </span>
                                        </button>
                                    </PopoverAnchor>
                                    <PopoverContent
                                        align="center"
                                        side="bottom"
                                        collisionPadding={12}
                                        className="max-w-[min(20rem,calc(100vw-2rem))] border-border shadow-lg"
                                        onOpenAutoFocus={(event) => event.preventDefault()}
                                    >
                                        <p className="text-sm font-semibold text-foreground">{opp.name}</p>
                                        <p className="mt-2 text-xs leading-snug text-muted-foreground">
                                            {opp.description}
                                        </p>
                                    </PopoverContent>
                                </Popover>
                            );
                        })}
                    </div>
                </div>

                <AppButton type="submit" disabled={hasActiveGame || isInBackgroundQueue || submitting} className="block mx-auto">
                    {hasActiveGame ? 'Game in Progress' : isInBackgroundQueue ? 'In Queue' : submitting ? 'Starting...' : 'Start Game'}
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

