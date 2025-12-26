import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { IDeckDetailedData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { getDeckFromServer } from '@/app/_hooks/data/decks';
import { DECK_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
/**
 * Hook to fetch a **single deck** by ID using TanStack Query.
 * Uses the `getDeckFromServer` helper under the hood.
 */
export const useDeckQuery = (deckId: string | undefined): {
    deck: IDeckDetailedData | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
} => {
    const { user } = useUser();
    const { data: session } = useSession();

    const isAuthenticated = session?.user?.userId && user?.authenticated;

    const query = useQuery<IDeckDetailedData>({
        queryKey: deckId ? DECK_QUERY_KEYS.DETAIL(deckId) : DECK_QUERY_KEYS.DETAIL(''),
        queryFn: async () => {
            if (!deckId) {
                throw new Error('Deck ID is required to fetch deck');
            }
            if (!isAuthenticated || !user) {
                throw new Error('User must be authenticated to fetch deck');
            }

            return await getDeckFromServer(deckId, user);
        },
        enabled: !!deckId && !!isAuthenticated,
        staleTime: 300 * 1000, // 300 seconds
    });

    return {
        deck: query.data ?? null,
        isLoading: query.isLoading,
        error: query.error ? (query.error as Error).message || 'An error occurred' : null,
        refetch: query.refetch,
    };
};