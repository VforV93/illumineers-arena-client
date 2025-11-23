/**
 * Fetch card rarity mappings from the backend API
 */

export interface IAlternativeArt {
    id: string;
    rarity: string;
}

export interface ICardRarityMapEntry {
    id: string;
    alternativeArts: IAlternativeArt[];
}

export type ICardRarityMap = ICardRarityMapEntry[];

/**
 * Fetch the complete card rarity mapping
 * @returns Array of card rarity mappings
 */
export const fetchCardRarityMap = async (): Promise<ICardRarityMap> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/get-card-rarity-map`);

        if (!response.ok) {
            throw new Error(`Failed to fetch card rarity map: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching card rarity map:', error);
        throw error;
    }
};

/**
 * Get alternative arts for a specific card
 * @param cardId The card ID to look up
 * @param rarityMap The rarity map to search in
 * @returns Array of alternative arts or empty array
 */
export const getAlternativeArtsForCard = (cardId: string, rarityMap: ICardRarityMap): IAlternativeArt[] => {
    const entry = rarityMap.find((item) => item.id === cardId);
    return entry?.alternativeArts || [];
};

/**
 * Get all card IDs that have alternative arts
 * @param rarityMap The rarity map to search in
 * @returns Array of card IDs
 */
export const getCardsWithAlternativeArts = (rarityMap: ICardRarityMap): string[] => {
    return rarityMap.map((item) => item.id);
};

/**
 * Check if a card has alternative arts
 * @param cardId The card ID to check
 * @param rarityMap The rarity map to search in
 * @returns True if the card has alternative arts
 */
export const hasAlternativeArts = (cardId: string, rarityMap: ICardRarityMap): boolean => {
    const arts = getAlternativeArtsForCard(cardId, rarityMap);
    return arts.length > 0;
};

