import { useQuery } from '@tanstack/react-query';
import { CARD_QUERY_KEYS } from '@/app/_utils/queryKeys';
import { IPreviewCard, IPreviewServerCard, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const fetchUnimplementedCards = async (): Promise<IPreviewCard[]> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/get-unimplemented`);
    if (!response.ok) {
        throw new Error(`Error fetching cards: ${response.statusText}`);
    }
    const data: IPreviewServerCard[] = await response.json();

    const previewCards = data.map((card: IPreviewServerCard) => ({
        id: card.id,
        setId: {
            set: card.set_id.set,
            number: card.set_id.number
        },
        types: card.types,
        nameAndSubtitle: card.name_and_subtitle,
        inkColors: (card.ink_colors || []) as IInkColor[]
    })) as IPreviewCard[];

    // Sort by set number
    return previewCards.sort((a: IPreviewCard, b: IPreviewCard) => {
        if (a.setId && b.setId) {
            return a.setId.number.localeCompare(b.setId.number, undefined, { numeric: true });
        }
        return 0;
    });
};

/**
 * Hook to fetch unimplemented cards
 * Cached for 5 minutes as this data doesn't change frequently
 */
export const useUnimplementedCardsQuery = () => {
    return useQuery<IPreviewCard[]>({
        queryKey: CARD_QUERY_KEYS.UNIMPLEMENTED,
        queryFn: fetchUnimplementedCards,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

