import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { StoredDeck, DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { loadDecks, convertToDisplayDecks } from '@/app/_utils/DeckStorageUtils';
import { DECK_QUERY_KEYS } from '@/app/_utils/queryKeys';

interface UseDecksQueryOptions {
    format?: 'stored' | 'display';
}

/**
 * Hook to fetch user decks using TanStack Query
 * Replaces the manual useState/useEffect pattern from useDeckFetcher
 */
export const useDecksQuery = (options: UseDecksQueryOptions = {}) => {
    const { format = 'stored' } = options;
    const { user } = useUser();
    const { data: session } = useSession();

    const isAuthenticated = session?.user?.userId && user?.authenticated;

    const query = useQuery<StoredDeck[]>({
        queryKey: DECK_QUERY_KEYS.LISTS(),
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
        enabled: isAuthenticated,
        staleTime: 30 * 1000, // 30 seconds
    });

    // Convert to display format if requested
    const decks = format === 'display' 
        ? convertToDisplayDecks(query.data || []) as DisplayDeck[]
        : (query.data || []) as StoredDeck[];

    return {
        ...query,
        decks,
        savedDecks: query.data || [],
    };
};

