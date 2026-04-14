import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/app/_hooks/data/apiClient';
import { GAME_QUERY_KEYS } from './queryKeys';

interface ActiveGameResponse {
    hasActiveGame: boolean;
}

async function fetchActiveGame(): Promise<ActiveGameResponse> {
    try {
        return await apiClient.get<ActiveGameResponse>('/active-game', {
            // Treat 401 as "no active game" rather than triggering a forced logout.
            skipAuthCheck: true,
        });
    } catch {
        // Network errors or unexpected server errors — fail silently.
        return { hasActiveGame: false };
    }
}

/**
 * Polls the server every 30 seconds to check whether the logged-in user has
 * an active game lobby (waiting or in-progress). Only runs when the user is
 * authenticated. A 401 response is treated as hasActiveGame: false.
 */
export function useActiveGameQuery() {
    const { status } = useSession();
    const isAuthenticated = status === 'authenticated';

    return useQuery<ActiveGameResponse>({
        queryKey: GAME_QUERY_KEYS.ACTIVE_GAME,
        queryFn: fetchActiveGame,
        enabled: isAuthenticated,
        refetchInterval: 30_000,
        staleTime: 15_000,
        retry: 0,
    });
}
