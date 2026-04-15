// Variant preference and card variant map API helpers

import { Rarity } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { apiClient } from './apiClient';

// ---------- Card variant map ----------

export interface IVariantArt {
    id: string;
    rarity: Rarity;
    effect?: string;
}

export interface ICardVariantMapEntry {
    id: string;
    variants: IVariantArt[];
}

export type ICardVariantMap = ICardVariantMapEntry[];

export interface IVariantPreference {
    cardId: string;
    variantCardId: string;
    rarity: Rarity;
    effect?: string;
}

export interface IVariantPreferencesResponse {
    userId: string;
    list: IVariantPreference[];
    updatedAt?: string;
}


/**
 * Fetch the complete card variant mapping
 * @returns Array of card variant mappings
 */
export const fetchCardVariantMap = async (): Promise<ICardVariantMap> => {
    try {
        const response = await apiClient.get<ICardVariantMap>('/get-card-variant-map');
        return response;
    } catch (error) {
        console.error('Error fetching card variant map:', error);
        throw error;
    }
};

/**
 * Save a card variant preference for the authenticated user
 * @param cardId The original card ID
 * @param variantCardId The selected variant card ID
 * @returns Success response
 */
export const saveCardVariantPreference = async (
    cardId: string,
    variantCardId: string,
    rarity: Rarity,
    effect?: string
): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await apiClient.post<{ success: boolean; message: string }>('/save-card-variant', {
            cardId,
            variantCardId,
            rarity,
            ...(effect !== undefined && { effect }),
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
        const response = await apiClient.get<{ preferences: IVariantPreferencesResponse }>('/get-user-variants-preferences');
        return response.preferences;
    } catch (error) {
        console.error('Error fetching variant preferences:', error);
        throw error;
    }
};