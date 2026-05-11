import { useMutation, useQueryClient } from '@tanstack/react-query';
import { refreshCatalog } from '@/app/_hooks/data/cosmetics';
import { COSMETIC_QUERY_KEYS } from './queryKeys';

export const useCatalogRefreshMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: refreshCatalog,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: COSMETIC_QUERY_KEYS.ALL });
        },
    });
};
