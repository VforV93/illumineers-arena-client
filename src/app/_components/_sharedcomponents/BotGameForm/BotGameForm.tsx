import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useUser } from '@/app/_contexts/User.context';
import { IDeckValidationFailures } from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { parseDeckFromSelection } from '@/app/_components/_sharedcomponents/BotGameForm/botGameDeckUtils';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import FavoriteDeckSelector from '../FavoriteDeckSelector';
import { MorphMatchupPanel } from '@/app/_components/_sharedcomponents/BotGameForm/MorphMatchupPanel';
import { useFavouriteDeckState } from '@/app/_hooks/useFavouriteDeckState';
import {
    useFavouriteDeck,
    LAST_SELECTED_BOT_MORPH_DECK_STORAGE_KEY,
} from '@/app/_hooks/queries';
import { useCreateBotGameMutation } from '@/app/_hooks/queries/useCreateBotGameMutation';
import { BotGameApiError } from '@/app/_hooks/data/games';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { useQueue } from '@/app/_contexts/Queue.context';
import { IoLayersOutline } from 'react-icons/io5';
import { getBotLocalAvatarPublicHref } from '@/app/_utils/botLocalAvatar';

const INK_ICON_URL = (color: string) => `/lorcana/inks/${color}.svg`;

interface IBotOpponent {
    value: string;
    name: string;
    colors: string[];
    description: string;
    /** When true, the player picks one of their decks for the bot to play. */
    usesPlayerDeck?: boolean;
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
        colors: ['amethyst', 'sapphire'],
        description: 'Amethyst–sapphire midrange. Boost and heal synergies with Cheshire Cat, Alma, and Luisa.',
    },

    {
        value: 'Morph',
        name: 'Morph',
        colors: [],
        usesPlayerDeck: true,
        description: 'Practice custom matchups. Choose any of your decks for Morph to play.',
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

    const { favouriteDeck: botFavouriteDeck, setFavouriteDeck: setBotFavouriteDeck } = useFavouriteDeck(
        savedDecks as { deckID: string }[],
        LAST_SELECTED_BOT_MORPH_DECK_STORAGE_KEY
    );

    const [botOpponent, setBotOpponent] = useState('Ursula');
    const morphCustomMatchupSelected = botOpponent === 'Morph';
    const opponentListRef = useRef<HTMLDivElement>(null);
    const [opponentListScroll, setOpponentListScroll] = useState({
        canScrollUp: false,
        canScrollDown: false,
    });
    const [submitting, setSubmitting] = useState(false);
    const [errorModalOpen, setErrorModalOpen] = useState(false);
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);
    const [errorTitle, setErrorTitle] = useState<string>('Deck Validation Error');

    const { mutate: createBotGame } = useCreateBotGameMutation();

    const updateOpponentListScroll = useCallback(() => {
        const el = opponentListRef.current;
        if (!el) {
            return;
        }
        const { scrollTop, scrollHeight, clientHeight } = el;
        setOpponentListScroll({
            canScrollUp: scrollTop > 4,
            canScrollDown: scrollTop + clientHeight < scrollHeight - 4,
        });
    }, []);

    useEffect(() => {
        const el = opponentListRef.current;
        if (!el) {
            return;
        }

        updateOpponentListScroll();
        el.addEventListener('scroll', updateOpponentListScroll, { passive: true });

        const resizeObserver = new ResizeObserver(updateOpponentListScroll);
        resizeObserver.observe(el);

        return () => {
            el.removeEventListener('scroll', updateOpponentListScroll);
            resizeObserver.disconnect();
        };
    }, [updateOpponentListScroll]);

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

        const playerDeckResult = parseDeckFromSelection(
            favouriteDeck,
            savedDecks,
            'Please select your deck.'
        );
        if (!playerDeckResult.ok) {
            showError(
                playerDeckResult.message === 'Deck Validation Error' ? 'Deck Validation Error' : 'No Deck Selected',
                playerDeckResult.details ?? playerDeckResult.message
            );
            return;
        }

        let botDeckPayload: { deck: unknown; deckID?: string } | undefined;
        if (morphCustomMatchupSelected) {
            const botDeckResult = parseDeckFromSelection(
                botFavouriteDeck,
                savedDecks,
                `Please select a deck for Morph.`
            );
            if (!botDeckResult.ok) {
                showError(
                    botDeckResult.message === 'Deck Validation Error' ? 'Deck Validation Error' : 'No Bot Deck Selected',
                    botDeckResult.details ?? botDeckResult.message
                );
                return;
            }
            botDeckPayload = {
                deck: botDeckResult.deck,
                ...(botDeckResult.deckID != null && { deckID: botDeckResult.deckID }),
            };
        }

        setSubmitting(true);
        createBotGame(
            {
                user: getUserPayload(user),
                deck: {
                    deck: playerDeckResult.deck,
                    ...(playerDeckResult.deckID != null && { deckID: playerDeckResult.deckID }),
                },
                ...(botDeckPayload != null && { botDeck: botDeckPayload }),
                botOpponent,
            },
            {
                onSuccess: () => router.push('/GameBoard'),
                onError: (error: unknown) => {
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
                {/* Opponent selector — scrollable list with peek + fade when more are below */}
                <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                        <label className="text-sm font-medium text-foreground">Choose Opponent</label>
                        {opponentListScroll.canScrollDown && (
                            <span className="text-[11px] font-medium text-muted-foreground">
                                {BOT_OPPONENTS.length} opponents — scroll for more
                            </span>
                        )}
                    </div>
                    <div className="relative mt-2">
                        {opponentListScroll.canScrollUp && (
                            <div
                                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-5 bg-gradient-to-b from-background/95 to-transparent"
                                aria-hidden
                            />
                        )}
                        <div
                            ref={opponentListRef}
                            className="flex max-h-[10.75rem] flex-col gap-2 overflow-y-auto pr-1 scroll-smooth [scrollbar-width:thin] [scrollbar-color:hsl(var(--border))_transparent]"
                            aria-label="Bot opponents"
                        >
                            {BOT_OPPONENTS.map((opp) => {
                                const selected = botOpponent === opp.value;
                                const avatarSrc =
                                    getBotLocalAvatarPublicHref(opp.value) ?? '/lorcana/avatar/profile-empty.webp';
                                const botDeckForDisplay =
                                    opp.usesPlayerDeck && botFavouriteDeck
                                        ? savedDecks.find((d) => d.deckID === botFavouriteDeck)
                                        : undefined;
                                const displayColors =
                                    botDeckForDisplay?.ink_colors?.length
                                        ? botDeckForDisplay.ink_colors
                                        : opp.colors;
                                const playerDeckForSubtitle =
                                    selected &&
                                    opp.usesPlayerDeck &&
                                    favouriteDeck &&
                                    botFavouriteDeck
                                        ? savedDecks.find((d) => d.deckID === favouriteDeck)
                                        : undefined;
                                return (
                                    <button
                                        key={opp.value}
                                        type="button"
                                        onClick={() => setBotOpponent(opp.value)}
                                        className={[
                                            'flex w-full shrink-0 cursor-pointer items-start gap-3 rounded-md border px-3 py-2 text-left transition-colors',
                                            selected
                                                ? 'border-primary bg-primary/10'
                                                : 'border-border bg-background/30 hover:bg-background/50',
                                        ].join(' ')}
                                    >
                                        <div
                                            className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2"
                                            style={{ borderColor: roles_colors[Role.Bot] }}
                                        >
                                            <Image
                                                src={avatarSrc}
                                                alt={opp.name}
                                                width={40}
                                                height={40}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {displayColors.length > 0 ? (
                                                    <div className="flex items-center gap-0.5">
                                                        {displayColors.map((color) => (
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
                                                ) : null}
                                                <span className="text-sm font-semibold text-foreground">{opp.name}</span>
                                                {opp.usesPlayerDeck ? (
                                                    <span className="rounded-md bg-muted px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                        Custom
                                                    </span>
                                                ) : null}
                                            </div>
                                            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                                                {opp.description}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        {opponentListScroll.canScrollDown && (
                            <>
                                <div
                                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-background via-background/85 to-transparent"
                                    aria-hidden
                                />
                                <div
                                    className="pointer-events-none absolute inset-x-0 bottom-1.5 z-10 flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
                                    aria-hidden
                                >
                                    <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                                    More opponents below
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {morphCustomMatchupSelected ? (
                    <MorphMatchupPanel
                        savedDecks={savedDecks}
                        favouriteDeck={favouriteDeck}
                        setFavouriteDeck={setFavouriteDeck}
                        botFavouriteDeck={botFavouriteDeck}
                        setBotFavouriteDeck={setBotFavouriteDeck}
                    />
                ) : (
                    <FavoriteDeckSelector
                        savedDecks={savedDecks}
                        favouriteDeck={favouriteDeck}
                        setFavouriteDeck={setFavouriteDeck}
                        label="Your deck"
                        placeholder="Select your deck"
                    />
                )}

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

