import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { StoredDeck, DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { retrieveDecksForUser } from '@/app/_utils/DeckStorageUtils';

const LAST_SELECTED_DECK_STORAGE_KEY = 'last_selected_deck';

interface UseDeckFetcherOptions<T extends 'stored' | 'display'> {
    format?: T;
    customSetDecks?: T extends 'display'
        ? (decks: DisplayDeck[]) => void
        : React.Dispatch<React.SetStateAction<StoredDeck[]>>;
}

const getStoredFavouriteDeck = (): string => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(LAST_SELECTED_DECK_STORAGE_KEY) || '';
};

const setStoredFavouriteDeck = (deckId: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(LAST_SELECTED_DECK_STORAGE_KEY, deckId);
};

export const useDeckFetcher = <T extends 'stored' | 'display' = 'stored'>(
    options: UseDeckFetcherOptions<T> = {} as UseDeckFetcherOptions<T>
) => {
    const { format, customSetDecks } = options;
    const { user } = useUser();
    const { data: session } = useSession();
    const [savedDecks, setSavedDecks] = useState<StoredDeck[]>([]);
    const [favouriteDeck, setFavouriteDeckState] = useState<string>(() => getStoredFavouriteDeck());
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const setFavouriteDeck = useCallback((deckId: string | ((prev: string) => string)) => {
        setFavouriteDeckState((prev) => {
            const newValue = typeof deckId === 'function' ? deckId(prev) : deckId;
            setStoredFavouriteDeck(newValue);
            return newValue;
        });
    }, []);

    const fetchDecks = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            if (format === 'display' && customSetDecks) {
                await retrieveDecksForUser(session?.user, user, { 
                    format: 'display' as const,
                    setDecks: customSetDecks as (decks: DisplayDeck[]) => void
                });
            } else {
                const storedFavourite = getStoredFavouriteDeck();
                await retrieveDecksForUser(session?.user, user, { 
                    setDecks: customSetDecks as React.Dispatch<React.SetStateAction<StoredDeck[]>> || setSavedDecks, 
                    setFirstDeck: storedFavourite ? undefined : setFavouriteDeck 
                });
            }
        } catch (err) {
            console.error('Error fetching decks:', err);
            setError('Server error when fetching decks');
        } finally {
            setIsLoading(false);
        }
    }, [user, session?.user, format, customSetDecks, setFavouriteDeck]);

    useEffect(() => {
        fetchDecks();
    }, [fetchDecks]);

    return {
        savedDecks,
        favouriteDeck,
        setFavouriteDeck,
        isLoading,
        error,
        refetchDecks: fetchDecks,
    };
};

