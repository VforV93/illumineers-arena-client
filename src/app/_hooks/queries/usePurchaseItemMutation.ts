import { useMutation, useQueryClient } from '@tanstack/react-query';
import { purchaseShopItem } from '@/app/_hooks/data/cosmetics';
import type { IPurchaseResponse } from '@/app/_hooks/data/cosmetics';
import { COSMETIC_QUERY_KEYS, INVENTORY_QUERY_KEYS, SHOP_QUERY_KEYS, WALLET_QUERY_KEYS } from './queryKeys';

export const usePurchaseItemMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<IPurchaseResponse, Error, { itemKey: string; expectedPriceTix: number; rotationVersion: number }>({
        mutationFn: ({ itemKey, expectedPriceTix, rotationVersion }) => purchaseShopItem(itemKey, expectedPriceTix, rotationVersion),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: SHOP_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: COSMETIC_QUERY_KEYS.ALL });
        },
    });
};
