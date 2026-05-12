import { useQuery } from '@tanstack/react-query';
import { getCatalog } from '@/app/_hooks/data/cosmetics';
import type { Slot, ICatalogItem } from '@/app/_hooks/data/cosmetics';
import { COSMETIC_QUERY_KEYS } from './queryKeys';

export const useCatalogQuery = (slot?: Slot) => {
    return useQuery<{ items: ICatalogItem[] }>({
        queryKey: COSMETIC_QUERY_KEYS.CATALOG(slot),
        queryFn: () => getCatalog(slot),
        staleTime: 5 * 60 * 1000,
    });
};
