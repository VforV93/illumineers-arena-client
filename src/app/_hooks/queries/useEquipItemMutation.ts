import { useMutation, useQueryClient } from '@tanstack/react-query';
import { equipItemOnServer } from '@/app/_hooks/data/cosmetics';
import type { Slot } from '@/app/_hooks/data/cosmetics';
import { COSMETIC_QUERY_KEYS, INVENTORY_QUERY_KEYS, USER_QUERY_KEYS } from './queryKeys';

export const useEquipItemMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ slot, itemKey }: { slot: Slot; itemKey: string }) =>
            equipItemOnServer(slot, itemKey),
        onSuccess: () => {
            // Re-fetch picker (all slots), inventory, and user (preferences mirror).
            queryClient.invalidateQueries({ queryKey: COSMETIC_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
        },
    });
};
