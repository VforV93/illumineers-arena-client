import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/_contexts/User.context';
import {
    deleteDecks,
    toggleFavouriteDeck,
    getDeckFromServer,
} from '@/app/_utils/DeckStorageUtils';
import { IDeckData } from '@/app/_utils/fetchDeckData';
import { IUser } from '@/app/_contexts/UserTypes';
import { DECK_QUERY_KEYS } from '@/app/_utils/queryKeys';
import { apiClient } from '@/app/_utils/apiClient';
import { v4 as uuid } from 'uuid';

/**
 * Hook for deleting decks
 */
export const useDeleteDecksMutation = () => {
    const queryClient = useQueryClient();
    const { user } = useUser();

    return useMutation({
        mutationFn: async (deckIds: string[]) => {
            if (!user?.authenticated) {
                throw new Error('User must be authenticated to delete decks');
            }
            return deleteDecks(deckIds, user);
        },
        onSuccess: () => {
            // Invalidate decks list to refetch
            queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS() });
        },
    });
};

/**
 * Hook for toggling favorite status of a deck
 */
export const useToggleFavoriteDeckMutation = () => {
    const queryClient = useQueryClient();
    const { user } = useUser();

    return useMutation({
        mutationFn: async ({ deckId, isFavorite }: { deckId: string; isFavorite: boolean }) => {
            if (!user?.authenticated) {
                throw new Error('User must be authenticated to toggle favorite');
            }
            return toggleFavouriteDeck(deckId, isFavorite, user);
        },
        onSuccess: () => {
            // Invalidate decks list to refetch
            queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS() });
        },
    });
};

/**
 * Hook for saving a deck to the server
 */
export const useSaveDeckMutation = () => {
    const queryClient = useQueryClient();
    const { user } = useUser();

    return useMutation({
        mutationFn: async ({ deckData, deckLink }: { deckData: IDeckData; deckLink: string }) => {
            if (!user) {
                throw new Error('User must be provided to save deck');
            }
            
            const payload = {
                user,
                deck: {
                    id: deckData.deckID || uuid(),
                    userId: user?.id,
                    deck: {
                        deckJSON: deckData.deck,
                        name: deckData.metadata?.name || 'Untitled Deck',
                        favourite: false,
                        isBuiltInDeck: deckData.isBuiltInDeck || false,
                        source: deckData.deckSource,
                        ink_colors: deckData.ink_colors,
                    }
                }
            };

            const response = await apiClient.post<{ deck: { id: string } }>('/api/save-deck', payload);
            return response.deck.id;
        },
        onSuccess: () => {
            // Invalidate decks list to refetch
            queryClient.invalidateQueries({ queryKey: DECK_QUERY_KEYS.LISTS() });
        },
    });
};

/**
 * Hook for fetching a single deck by ID
 */
export const useDeckQuery = (deckId: string | null) => {
    const { user } = useUser();

    return useQuery({
        queryKey: DECK_QUERY_KEYS.DETAIL(deckId || ''),
        queryFn: async () => {
            if (!deckId || !user?.authenticated) {
                throw new Error('Deck ID and authenticated user required');
            }
            return getDeckFromServer(deckId, user);
        },
        enabled: !!deckId && !!user?.authenticated,
        staleTime: 60 * 1000, // 1 minute
    });
};

