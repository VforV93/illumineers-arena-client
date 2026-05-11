import { useQuery } from '@tanstack/react-query';
import { getCosmeticPicker } from '@/app/_hooks/data/cosmetics';
import type { Slot, ICosmeticPickerView } from '@/app/_hooks/data/cosmetics';
import { COSMETIC_QUERY_KEYS } from './queryKeys';

export const useCosmeticPickerQuery = (slot: Slot) => {
    return useQuery<ICosmeticPickerView>({
        queryKey: COSMETIC_QUERY_KEYS.PICKER(slot),
        queryFn: () => getCosmeticPicker(slot),
        staleTime: 30 * 1000,
    });
};
