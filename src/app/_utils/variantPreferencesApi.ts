/**
 * API utilities for managing user holographic card preferences
 */

import { apiClient } from '@/app/_utils/apiClient';

interface IVariantPreference {
    cardId: string;
    variantCardId: string;
    rarity: string;
}

export interface IVariantPreferencesResponse {
    userId: string;
    list: IVariantPreference[];
    updatedAt?: string;
}

/**
 * Save a card variant preference for the authenticated user
 * @param cardId The original card ID
 * @param variantCardId The selected variant card ID
 * @returns Success response
 */
export const saveCardVariantPreference = async (
    cardId: string,
    variantCardId: string,
    rarity: string
): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await apiClient.post<{ success: boolean; message: string }>('/api/save-card-variant', {
            cardId,
            variantCardId,
            rarity
        });
        return response;
    } catch (error) {
        console.error('Error saving card variant preference:', error);
        throw error;
    }
};

/**
 * Get all variant preferences for the authenticated user
 * @returns User's variant preferences
 */
export const getUserVariantPreferences = async (): Promise<IVariantPreferencesResponse> => {
    try {
        const response = await apiClient.get<{ preferences: IVariantPreferencesResponse }>('/api/get-user-variants-preferences');
        return response.preferences;
    } catch (error) {
        console.error('Error fetching variant preferences:', error);
        throw error;
    }
};

/**
 * Get the preferred variant card ID for a specific card
 * @param cardId The card ID to look up
 * @param preferences User's variant preferences
 * @returns The preferred variant card ID, or undefined if not set
 */
export const getPreferredVariantCardId = (
    cardId: string,
    preferences: IVariantPreferencesResponse | null
): string | undefined => {
    if (!preferences) return undefined;
    const preference = preferences.list.find((p) => p.cardId === cardId);
    return preference?.variantCardId;
};

/**
 * Check if a card has a saved preference
 * @param cardId The card ID to check
 * @param preferences User's variant preferences
 * @returns True if the card has a saved preference
 */
export const hasVariantPreference = (
    cardId: string,
    preferences: IVariantPreferencesResponse | null
): boolean => {
    if (!preferences) return false;
    return preferences.list.some((p) => p.cardId === cardId);
};

