import { useQuery } from '@tanstack/react-query';
import { CARD_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { apiClient } from '@/app/_hooks/data/apiClient';
import { ICardMapEntry } from '@/app/_hooks/data/cards';

const fetchCardMap = async (): Promise<ICardMapEntry[]> => {
    const response = await apiClient.get<ICardMapEntry[]>('/api/get-card-map');
    return response;
};

/**
 * Hook to fetch the card map
 * This data rarely changes, so we cache it for 1 hour
 */
export const useCardMapQuery = () => {
    return useQuery<ICardMapEntry[]>({
        queryKey: CARD_QUERY_KEYS.MAP,
        queryFn: fetchCardMap,
        staleTime: 60 * 60 * 1000, // 1 hour
        gcTime: 2 * 60 * 60 * 1000, // 2 hours
    });
};


