import { useQuery } from '@tanstack/react-query';
import { getInventory } from '@/app/_hooks/data/cosmetics';
import type { IUserInventory } from '@/app/_hooks/data/cosmetics';
import { INVENTORY_QUERY_KEYS } from './queryKeys';

export const useInventoryQuery = () => {
    return useQuery<IUserInventory>({
        queryKey: INVENTORY_QUERY_KEYS.DETAIL,
        queryFn: getInventory,
        staleTime: 30 * 1000,
    });
};
