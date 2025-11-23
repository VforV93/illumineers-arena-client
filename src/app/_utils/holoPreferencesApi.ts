/**
 * API utilities for managing user holographic card preferences
 */

export interface IHoloPreference {
    cardId: string;
    variantCardId: string;
}

export interface IHoloPreferencesResponse {
    id: string;
    userId: string;
    list: IHoloPreference[];
    updatedAt?: string;
}

/**
 * Save a card rarity preference for the authenticated user
 * @param cardId The original card ID
 * @param variantCardId The selected variant card ID
 * @returns Success response
 */
export const saveCardRarityPreference = async (
    cardId: string,
    variantCardId: string
): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/save-card-rarity`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cardId, variantCardId }),
            credentials: 'include'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `Failed to save card rarity: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error saving card rarity preference:', error);
        throw error;
    }
};

/**
 * Get all holographic preferences for the authenticated user
 * @returns User's holo preferences
 */
export const getUserHoloPreferences = async (): Promise<IHoloPreferencesResponse> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/get-user-holo-preferences`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `Failed to fetch holo preferences: ${response.status}`);
        }

        const data = await response.json();
        return data.preferences;
    } catch (error) {
        console.error('Error fetching holo preferences:', error);
        throw error;
    }
};

/**
 * Get the preferred holo card ID for a specific card
 * @param cardId The card ID to look up
 * @param preferences User's holo preferences
 * @returns The preferred holo card ID, or undefined if not set
 */
export const getPreferredVariantCardId = (
    cardId: string,
    preferences: IHoloPreferencesResponse | null
): string | undefined => {
    if (!preferences) return undefined;
    const preference = preferences.list.find((p) => p.cardId === cardId);
    return preference?.variantCardId;
};

/**
 * Check if a card has a saved preference
 * @param cardId The card ID to check
 * @param preferences User's holo preferences
 * @returns True if the card has a saved preference
 */
export const hasHoloPreference = (
    cardId: string,
    preferences: IHoloPreferencesResponse | null
): boolean => {
    if (!preferences) return false;
    return preferences.list.some((p) => p.cardId === cardId);
};

