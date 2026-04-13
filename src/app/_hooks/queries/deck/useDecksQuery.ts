import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import type { IUser } from '@/app/_contexts/UserTypes';
import { StoredDeck, DisplayDeck, IDeckDetailedData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { convertToDisplayDecks } from '@/app/_utils/DeckStorageUtils';
import { loadDecks, deleteDecks, toggleFavouriteDeck, saveDeckToServer, editDeckOnServer, restoreDeckOnServer, type EditDeckResult } from '@/app/_hooks/data/decks';
import { IDeckData } from '@/app/_hooks/data/cards';
import { DECK_QUERY_KEYS } from '../queryKeys';

interface UseDecksQueryOptions {
    format?: 'stored' | 'display';
    sortBy?: 'Favourites' | 'Name' | string;
    enabled?: boolean;
}

/** Body of `DECK_QUERY_KEYS.LISTS` — shared by `useQuery` and imperative cache updates. */
async function fetchSortedStoredDecksList(
    isAuthenticated: unknown,
    user: IUser | null | undefined,
): Promise<StoredDeck[]> {
    if (!isAuthenticated || !user) {
        return [];
    }
    const decks = await loadDecks();
    return decks.sort((a, b) => {
        if (a.favourite && !b.favourite) return -1;
        if (!a.favourite && b.favourite) return 1;
        return 0;
    });
}

/**
 * Hook to fetch user decks using TanStack Query
 * Replaces the manual useState/useEffect pattern from useDeckFetcher
 */
export const useDecksQuery = (options: UseDecksQueryOptions = {}) => {
    const { format = 'stored' } = options;
    const { user } = useUser();
    const { data: session } = useSession();
    const queryClient = useQueryClient();

    const role = user?.role;

    const isAuthenticated = session?.user?.userId && user?.authenticated;

    const query = useQuery<StoredDeck[]>({
        queryKey: DECK_QUERY_KEYS.LISTS(role),
        queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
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

    // Delete decks mutation
    const deleteDecksMutation = useMutation({
        mutationFn: async (deckIds: string[]) => {
            if (!user?.authenticated) {
                throw new Error('User must be authenticated to delete decks');
            }
            return deleteDecks(deckIds);
        },
        onSuccess: async () => {
            // `fetchQuery` updates the list cache even when every `useDecksQuery` observer
            // uses `enabled: false` (disabled queries ignore invalidate/refetch).
            await queryClient.fetchQuery({
                queryKey: DECK_QUERY_KEYS.LISTS(role),
                queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
            });
        },
    });

    // Toggle favorite mutation
    const toggleFavoriteMutation = useMutation({
        mutationFn: async ({ deckId, isFavorite }: { deckId: string; isFavorite: boolean }) => {
            if (!user?.authenticated) {
                throw new Error('User must be authenticated to toggle favorite');
            }
            return toggleFavouriteDeck(deckId, isFavorite);
        },
        onSuccess: async () => {
            await queryClient.fetchQuery({
                queryKey: DECK_QUERY_KEYS.LISTS(role),
                queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
            });
        },
    });

    // Save deck mutation (for adding new decks only)
    const saveDeckMutation = useMutation({
        mutationFn: async ({ deckData }: { deckData: IDeckData }) => {
            if (!user) {
                throw new Error('User must be provided to save deck');
            }
            return saveDeckToServer(deckData);
        },
        onSuccess: async () => {
            await queryClient.fetchQuery({
                queryKey: DECK_QUERY_KEYS.LISTS(role),
                queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
            });
        },
    });

    // Edit deck mutation (soft-delete old, create new; for editing existing deck)
    const editDeckMutation = useMutation({
        mutationFn: async ({
            deckId,
            payload,
        }: {
            deckId: string;
            payload: { name: string; deckJSON: unknown[]; contentDeckId: string; ink_colors?: string[] };
        }): Promise<EditDeckResult> => {
            if (!user?.authenticated) {
                throw new Error('User must be authenticated to edit deck');
            }
            return editDeckOnServer(deckId, payload);
        },
        onSuccess: async (result, { deckId }) => {
            if (!result.success) return;
            await queryClient.fetchQuery({
                queryKey: DECK_QUERY_KEYS.LISTS(role),
                queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
            });
            queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.DETAIL(deckId) });
        },
    });

    const deleteDecksHandler = async (deckIds: string[]) => {
        await deleteDecksMutation.mutateAsync(deckIds);
    };

    const toggleFavoriteHandler = async (deckId: string, isFavorite: boolean) => {
        await toggleFavoriteMutation.mutateAsync({ deckId, isFavorite });
    };

    const saveDeckHandler = async (deckData: IDeckData): Promise<string | null> => {
        return await saveDeckMutation.mutateAsync({ deckData });
    };

    const editDeckHandler = async (
        deckId: string,
        payload: { name: string; deckJSON: unknown[]; contentDeckId: string; ink_colors?: string[] }
    ): Promise<EditDeckResult> => {
        return await editDeckMutation.mutateAsync({ deckId, payload });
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
        editDeck: editDeckHandler,
    };
};

export const useRestoreDeckMutation = () => {
    const queryClient = useQueryClient();
    const { user } = useUser();
    const { data: session } = useSession();
    const role = user?.role;
    const isAuthenticated = session?.user?.userId && user?.authenticated;

    return useMutation({
        mutationFn: (deck: IDeckDetailedData) => restoreDeckOnServer(deck),
        onSuccess: async (_void, deck) => {
            await queryClient.fetchQuery({
                queryKey: DECK_QUERY_KEYS.LISTS(role),
                queryFn: () => fetchSortedStoredDecksList(isAuthenticated, user),
            });
            await queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.DETAIL(deck.id) });
        },
    });
};

