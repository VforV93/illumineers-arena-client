import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CARD_QUERY_KEYS, PREFERENCES_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { fetchCardVariantMap, saveCardVariantPreference, ICardVariantMap } from '@/app/_hooks/data/variants';

/**
 * Hook to fetch the card variant map
 * This data rarely changes, so we cache it for 1 hour
 */
export const useCardVariantMapQuery = () => {
    return useQuery<ICardVariantMap>({
        queryKey: CARD_QUERY_KEYS.VARIANT_MAP,
        queryFn: fetchCardVariantMap,
        staleTime: 60 * 60 * 1000, // 1 hour
        gcTime: 2 * 60 * 60 * 1000, // 2 hours
    });
};

