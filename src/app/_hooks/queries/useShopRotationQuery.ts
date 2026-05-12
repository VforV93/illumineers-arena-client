import { useQuery } from '@tanstack/react-query';
import { getShopRotation } from '@/app/_hooks/data/cosmetics';
import type { IShopRotationView } from '@/app/_hooks/data/cosmetics';
import { SHOP_QUERY_KEYS } from './queryKeys';

export const useShopRotationQuery = (enabled: boolean = true) => {
    return useQuery<IShopRotationView>({
        queryKey: SHOP_QUERY_KEYS.ROTATION,
        queryFn: getShopRotation,
        staleTime: 60 * 1000,
        refetchInterval: 60 * 1000,
        enabled,
        retry: (failureCount, error) => {
            // Don't retry on 404 (no active rotation) — that's a valid state.
            const message = (error as Error)?.message ?? '';
            if (message.includes('404')) {
                return false;
            }
            return failureCount < 3;
        },
    });
};
