import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { StoredDeck, DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { retrieveDecksForUser } from '@/app/_utils/DeckStorageUtils';

interface UseDeckFetcherOptions<T extends 'stored' | 'display'> {
    format?: T;
    customSetDecks?: T extends 'display'
        ? (decks: DisplayDeck[]) => void
        : React.Dispatch<React.SetStateAction<StoredDeck[]>>;
}

export const useDeckFetcher = <T extends 'stored' | 'display' = 'stored'>(
    options: UseDeckFetcherOptions<T> = {} as UseDeckFetcherOptions<T>
) => {
    const { format, customSetDecks } = options;
    const { user } = useUser();
    const { data: session } = useSession();
    const [savedDecks, setSavedDecks] = useState<StoredDeck[]>([]);
    const [favouriteDeck, setFavouriteDeck] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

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
                await retrieveDecksForUser(session?.user, user, { 
                    setDecks: customSetDecks as React.Dispatch<React.SetStateAction<StoredDeck[]>> || setSavedDecks, 
                    setFirstDeck: setFavouriteDeck 
                });
            }
        } catch (err) {
            console.error('Error fetching decks:', err);
            setError('Server error when fetching decks');
        } finally {
            setIsLoading(false);
        }
    }, [user, session?.user, format, customSetDecks]);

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

