/**
 * Fetch card variant mappings from the backend API
 */

import { apiClient } from '@/app/_utils/apiClient';

interface IVariantArt {
    id: string;
    rarity: string;
}

export interface ICardVariantMapEntry {
    id: string;
    variants: IVariantArt[];
}

export type ICardVariantMap = ICardVariantMapEntry[];

/**
 * Fetch the complete card variant mapping
 * @returns Array of card variant mappings
 */
export const fetchCardVariantMap = async (): Promise<ICardVariantMap> => {
    try {
        const response = await apiClient.get<ICardVariantMap>('/api/get-card-variant-map');
        return response;
    } catch (error) {
        console.error('Error fetching card variant map:', error);
        throw error;
    }
};

/**
 * Get alternative arts for a specific card
 * @param cardId The card ID to look up
 * @param variantMap The variant map to search in
 * @returns Array of alternative arts or empty array
 */
export const getVariantsForCard = (cardId: string, variantMap: ICardVariantMap): IVariantArt[] => {
    const entry = variantMap.find((item) => item.id === cardId);
    return entry?.variants || [];
};

/**
 * Get all card IDs that have variants
 * @param variantMap The variant map to search in
 * @returns Array of card IDs
 */
export const getCardsWithVariants = (variantMap: ICardVariantMap): string[] => {
    return variantMap.map((item) => item.id);
};

/**
 * Check if a card has alternative arts
 * @param cardId The card ID to check
 * @param variantMap The variant map to search in
 * @returns True if the card has alternative arts
 */
export const hasVariants = (cardId: string, variantMap: ICardVariantMap): boolean => {
    const arts = getVariantsForCard(cardId, variantMap);
    return arts.length > 0;
};

