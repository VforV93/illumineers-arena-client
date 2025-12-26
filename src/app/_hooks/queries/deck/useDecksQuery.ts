import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { StoredDeck, DisplayDeck, IDeckDetailedData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { convertToDisplayDecks } from '@/app/_utils/DeckStorageUtils';
import { loadDecks, deleteDecks, toggleFavouriteDeck, saveDeckToServer, getDeckFromServer } from '@/app/_hooks/data/decks';
import { IDeckData } from '@/app/_hooks/data/cards';
import { DECK_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';

interface UseDecksQueryOptions {
    format?: 'stored' | 'display';
    sortBy?: 'Favourites' | 'Name' | string;
    enabled?: boolean;
}

/**
 * Hook to fetch user decks using TanStack Query
 * Replaces the manual useState/useEffect pattern from useDeckFetcher
 */
export const useDecksQuery = (options: UseDecksQueryOptions = {}): {
    decks: StoredDeck[] | DisplayDeck[];
    savedDecks: StoredDeck[];
    userDecks: DisplayDeck[];
    structuredDecks: DisplayDeck[];
    error: string | null;
    isLoading: boolean;
    refetch: () => void;
    deleteDecks: (deckIds: string[]) => Promise<void>;
    toggleFavorite: (deckId: string, isFavorite: boolean) => Promise<void>;
    saveDeck: (deckData: IDeckData, deckLink: string) => Promise<string | null>;
} => {
    const { format = 'stored' } = options;
    const { user } = useUser();
    const { data: session } = useSession();
    const queryClient = useQueryClient();

    const isAuthenticated = session?.user?.userId && user?.authenticated;

    const query = useQuery<StoredDeck[]>({
        queryKey: DECK_QUERY_KEYS.LISTS,
        queryFn: async () => {
            if (!isAuthenticated || !user) {
                return [];
            }
            const decks = await loadDecks(user);
            // Sort decks with favorites first
            return decks.sort((a, b) => {
                if (a.favourite && !b.favourite) return -1;
                if (!a.favourite && b.favourite) return 1;
                return 0;
            });
        },
        enabled: options.enabled ?? (!!isAuthenticated),
        staleTime: 300 * 1000, // 300 seconds
    });

    // Convert to display format if requested
    const decks: DisplayDeck[] | StoredDeck[] = format === 'display' 
        ? convertToDisplayDecks(query.data || []) as DisplayDeck[]
        : (query.data || []) as StoredDeck[];

    const savedDecks: StoredDeck[] = query.data || [];

    // When format is 'display', also return separated userDecks and structuredDecks
    let userDecks = format === 'display' 
        ? (decks as DisplayDeck[]).filter(deck => !deck.isBuiltInDeck)
        : [];
    
    let structuredDecks = format === 'display'
        ? (decks as DisplayDeck[]).filter(deck => deck.isBuiltInDeck)
        : [];

    // Apply sorting if format is 'display' and sortBy is provided
    if (format === 'display' && options.sortBy) {
        const allDecks = [...userDecks, ...structuredDecks];
        let sortedDecks: DisplayDeck[];

        switch (options.sortBy) {
            case 'Favourites':
                sortedDecks = [...allDecks].sort((a, b) => {
                    // Favourite decks first
                    if (a.favourite && !b.favourite) return -1;
                    if (!a.favourite && b.favourite) return 1;
                    // Then sort by name
                    return a.metadata.name.localeCompare(b.metadata.name);
                });
                break;

            case 'Name':
                sortedDecks = [...allDecks].sort((a, b) => {
                    // Alphabetically by name
                    return a.metadata.name.localeCompare(b.metadata.name);
                });
                break;

            default:
                // Default to favourites first if sort option is unrecognized
                sortedDecks = [...allDecks].sort((a, b) => {
                    if (a.favourite && !b.favourite) return -1;
                    if (!a.favourite && b.favourite) return 1;
                    return 0;
                });
        }

        // Re-separate sorted decks
        userDecks = sortedDecks.filter(deck => !deck.isBuiltInDeck);
        structuredDecks = sortedDecks.filter(deck => deck.isBuiltInDeck);
    }

    // Delete decks handler (encapsulates mutation + invalidation)
    const deleteDecksHandler = async (deckIds: string[]) => {
        if (!user?.authenticated) {
            throw new Error('User must be authenticated to delete decks');
        }

        await deleteDecks(deckIds, user);
        // Invalidate decks list to refetch
        queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS });
    };

    // Toggle favorite handler (encapsulates mutation + invalidation)
    const toggleFavoriteHandler = async (deckId: string, isFavorite: boolean) => {
        if (!user?.authenticated) {
            throw new Error('User must be authenticated to toggle favorite');
        }

        await toggleFavouriteDeck(deckId, isFavorite, user);
        // Invalidate decks list to refetch
        queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS });
    };

    const saveDeckHandler = async (deckData: IDeckData, deckLink: string): Promise<string | null> => {
        if (!user) {
            throw new Error('User must be provided to save deck');
        }

        const deckID = await saveDeckToServer(deckData, deckLink, user);
        // After saving, refresh decks
        queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS });
        return deckID;
    };

    return {
        ...query,
        decks,
        savedDecks,
        userDecks: userDecks as DisplayDeck[],
        structuredDecks: structuredDecks as DisplayDeck[],
        error: query.error ? (query.error as Error).message || 'An error occurred' : null,
        isLoading: query.isLoading,
        refetch: query.refetch,
        deleteDecks: deleteDecksHandler,
        toggleFavorite: toggleFavoriteHandler,
        saveDeck: saveDeckHandler,
    };
};

