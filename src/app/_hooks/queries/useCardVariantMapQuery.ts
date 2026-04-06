import { useQuery } from '@tanstack/react-query';
import { CARD_QUERY_KEYS } from './queryKeys';
import { fetchCardVariantMap, ICardVariantMap } from '@/app/_hooks/data/variants';
import { isCardVariantMapAvailable, Role } from '@/app/_utils/roleUtils';

/**
 * Hook to fetch the card variant map
 * This data rarely changes, so we cache it for 1 hour
 */
export const useCardVariantMapQuery = (role: Role | undefined) => {
    return useQuery<ICardVariantMap>({
        queryKey: CARD_QUERY_KEYS.VARIANT_MAP(role),
        queryFn: fetchCardVariantMap,
        staleTime: 60 * 60 * 1000, // 1 hour
        gcTime: 2 * 60 * 60 * 1000, // 2 hours
        // enabled: isCardVariantMapAvailable(role),
    });
};

