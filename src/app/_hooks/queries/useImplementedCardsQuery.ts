import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CARD_QUERY_KEYS } from './queryKeys';
import { IPreviewCard, IPreviewServerCard, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { ISetCodeMap, SetCodeMap } from '@/app/_constants/constants';
import { apiClient } from '@/app/_hooks/data/apiClient';

const fetchImplementedCards = async (): Promise<IPreviewCard[]> => {
    const data: IPreviewServerCard[] = await apiClient.get<IPreviewServerCard[]>('/get-implemented');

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
 * Hook to fetch implemented cards and manage filter state.
 * Cached for 5 minutes as this data doesn't change frequently.
 */
export const useImplementedCardsQuery = () => {
    const [implementedCards, setImplementedCards] = useState<IPreviewCard[]>([]);
    const [filteredCards, setFilteredCards] = useState<IPreviewCard[]>([]);
    const [availableSets, setAvailableSets] = useState<ISetCodeMap[]>([]);

    // Filter state
    const [setFilter, setSetFilter] = useState('All');
    const [typeFilter, setTypeFilter] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedInkColors, setSelectedInkColors] = useState<IInkColor[]>([]);

    const query = useQuery<IPreviewCard[]>({
        queryKey: CARD_QUERY_KEYS.IMPLEMENTED,
        queryFn: fetchImplementedCards,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    const { data } = query;

    // Sync query data into local state + derive available sets
    useEffect(() => {
        if (!data) return;

        setImplementedCards(data);
        setFilteredCards(data);

        const sets = data.reduce((acc: string[], card: IPreviewCard) => {
            if (card.setId && card.setId.set) {
                const setCode = card.setId.set.toUpperCase();
                if (!acc.includes(setCode)) {
                    acc.push(setCode);
                }
            }
            return acc;
        }, []);

        const setNames = sets.map((set: string) => SetCodeMap[set as keyof typeof SetCodeMap]);

        setAvailableSets(setNames);
    }, [data]);

    // Apply filters whenever filter criteria change
    useEffect(() => {
        let results = implementedCards;

        // Apply set filter if not "All"
        if (setFilter !== 'All') {
            results = results.filter((card: IPreviewCard) =>
                card.setId && card.setId.set.toUpperCase() === setFilter
            );
        }

        // Apply card type filter if not "All"
        if (typeFilter !== 'All') {
            const typeLower = typeFilter.toLowerCase();
            results = results.filter((card: IPreviewCard) => {
                const cardTypes = (card.types || '').toLowerCase();
                return cardTypes.includes(typeLower) || cardTypes.split(/\s*,\s*/).some((t) => t.trim() === typeLower);
            });
        }

        // Apply search query filter if not empty
        if (searchQuery.trim() !== '') {
            const queryStr = searchQuery.toLowerCase();
            results = results.filter((card: IPreviewCard) => {
                const nameAndSubtitle = card.nameAndSubtitle?.toLowerCase() || '';
                return nameAndSubtitle.includes(queryStr);
            });
        }

        // Apply ink color filter if any colors are selected
        if (selectedInkColors.length > 0) {
            results = results.filter((card: IPreviewCard) => {
                if (!card.inkColors || card.inkColors.length === 0) return false;

                if (selectedInkColors.length === 2) {
                    // If 2 colors selected:
                    // - Card with 1 color: include if that color is one of the 2 selected
                    // - Card with 2 colors: include only if it has exactly those 2 colors
                    if (card.inkColors.length === 1) {
                        return selectedInkColors.includes(card.inkColors[0]);
                    } else if (card.inkColors.length === 2) {
                        const cardColorsSet = new Set(card.inkColors);
                        const selectedColorsSet = new Set(selectedInkColors);
                        return cardColorsSet.size === selectedColorsSet.size &&
                            card.inkColors.every(color => selectedColorsSet.has(color));
                    } else {
                        return false; // Cards with 3+ colors are excluded when 2 colors are selected
                    }
                } else {
                    // If 1 color or 3+ colors selected: card must include at least one of the selected colors
                    return card.inkColors.some(color => selectedInkColors.includes(color));
                }
            });
        }

        setFilteredCards(results);
    }, [implementedCards, setFilter, typeFilter, searchQuery, selectedInkColors]);

    return {
        ...query,
        implementedCards,
        filteredCards,
        availableSets,
        setFilter,
        setSetFilter,
        typeFilter,
        setTypeFilter,
        searchQuery,
        setSearchQuery,
        selectedInkColors,
        setSelectedInkColors,
    };
};


