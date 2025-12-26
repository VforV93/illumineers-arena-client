import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PREFERENCES_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import {
    getUserVariantPreferences,
    saveCardVariantPreference,
    IVariantPreferencesResponse,
} from '@/app/_hooks/data/variants';

/**
 * Hook to fetch user variant preferences
 */
const _useVariantPreferencesQuery = () => {
    return useQuery<IVariantPreferencesResponse>({
        queryKey: PREFERENCES_QUERY_KEYS.VARIANTS,
        queryFn: getUserVariantPreferences,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

/**
 * Hook to save a card variant preference
 */
const _useSaveVariantPreferenceMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            cardId,
            variantCardId,
            rarity,
        }: {
            cardId: string;
            variantCardId: string;
            rarity: string;
        }) => {
            return saveCardVariantPreference(cardId, variantCardId, rarity);
        },
        onSuccess: () => {
            // Invalidate variant preferences to refetch
            queryClient.invalidateQueries({ queryKey: PREFERENCES_QUERY_KEYS.VARIANTS });
        },
    });
};

/**
 * Unified hook for variant preferences that combines query and mutation
 */
const useVariantPreferences = () => {
    const query = _useVariantPreferencesQuery();
    const mutation = _useSaveVariantPreferenceMutation();

    return {
        ...query,
        data: query.data ?? null,
        saveVariantPreference: mutation,
    };
};

export default useVariantPreferences;
