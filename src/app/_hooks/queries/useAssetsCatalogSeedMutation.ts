import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/_hooks/data/apiClient';

export function useAssetsCatalogSeedMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            return apiClient.post<{ success: boolean; count: number }>('/admin/assets/seed', {});
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['assets-catalog'] });
        },
    });
}
