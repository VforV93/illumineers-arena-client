import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/app/_hooks/data/apiClient';
import { LORCANA_SETS_QUERY_KEYS } from './queryKeys';

export interface ILorcanaSetEntity {
    id: string;
    setName: string;
    abbreviation: string;
    releaseDate: string;
}

async function fetchLorcanaSets(): Promise<ILorcanaSetEntity[]> {
    return apiClient.get<ILorcanaSetEntity[]>('/lorcana-sets');
}

/**
 * Hook to fetch all Lorcana sets (authenticated).
 * Returns the list sorted by releaseDate ascending (as provided by the API).
 */
export function useLorcanaSetsQuery(enabled = true) {
    return useQuery<ILorcanaSetEntity[]>({
        queryKey: LORCANA_SETS_QUERY_KEYS.ALL,
        queryFn: fetchLorcanaSets,
        enabled,
        staleTime: 5 * 60 * 1000, // 5 min – sets rarely change
        retry: 0,
    });
}
