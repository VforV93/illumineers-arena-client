import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PREFERENCES_QUERY_KEYS } from './queryKeys';
import {
    getUserVariantPreferences,
    saveCardVariantPreference,
    IVariantPreferencesResponse,
} from '@/app/_hooks/data/variants';
import { isCardVariantMapAvailable, Role } from '@/app/_utils/roleUtils';
import { Rarity } from '@/app/_components/_sharedcomponents/Cards/HoloUtils';

/**
 * Hook to fetch user variant preferences
 */
const _useVariantPreferencesQuery = (role: Role | undefined) => {
    return useQuery<IVariantPreferencesResponse>({
        queryKey: PREFERENCES_QUERY_KEYS.VARIANTS(role),
        queryFn: getUserVariantPreferences,
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: isCardVariantMapAvailable(role),
    });
};

/**
 * Hook to save a card variant preference
 */
const _useSaveVariantPreferenceMutation = (role: Role | undefined) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            cardId,
            variantCardId,
            rarity,
            effect,
        }: {
            cardId: string;
            variantCardId: string;
            rarity: Rarity;
            effect?: string;
        }) => {
            return saveCardVariantPreference(cardId, variantCardId, rarity, effect);
        },
        onSuccess: () => {
            // Invalidate variant preferences to refetch
            queryClient.invalidateQueries({ queryKey: PREFERENCES_QUERY_KEYS.VARIANTS(role) });
        },
    });
};

/**
 * Unified hook for variant preferences that combines query and mutation
 */
export const useVariantPreferences = (role: Role | undefined) => {
    const query = _useVariantPreferencesQuery(role);
    const mutation = _useSaveVariantPreferenceMutation(role);

    return {
        ...query,
        data: query.data ?? null,
        saveVariantPreference: mutation,
    };
};