import { useQuery } from '@tanstack/react-query';
import { CARD_QUERY_KEYS } from './queryKeys';
import { fetchCardVariantMap, ICardVariantMap } from '@/app/_hooks/data/variants';

/**
 * Hook to fetch the card variant map
 * This data rarely changes, so we cache it for 1 hour
 */
export const useCardVariantMapQuery = (role: string | undefined) => {
    return useQuery<ICardVariantMap>({
        queryKey: CARD_QUERY_KEYS.VARIANT_MAP(role),
        queryFn: fetchCardVariantMap,
        staleTime: 60 * 60 * 1000, // 1 hour
        gcTime: 2 * 60 * 60 * 1000, // 2 hours
        enabled: role ? role === 'Iconic' || role === 'Enchanted' : false,
    });
};

