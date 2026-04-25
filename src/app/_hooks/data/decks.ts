// Deck-related API helpers, grouped under the data layer

import {
    IDeckDetailedData,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IDeckData } from '@/app/_hooks/data/cards';
import { IUser } from '@/app/_contexts/UserTypes';
import { apiClient } from './apiClient';
import { v4 as uuid } from 'uuid';
import type { IDeckStatsEntity } from '@/app/_hooks/data/deckStats.types';

/**
 * Loads decks from the server
 * @returns Promise that resolves to the array of decks
 */
export const loadDecks = async (): Promise<StoredDeck[]> => {
    try {

        const result = await apiClient.get<StoredDeck[]>('/get-decks');
        return result;
    } catch (error: unknown) {
        console.error('Error loading decks:', error);
        throw error;
    }
};

export const deleteDecks = async (deckIds: string[]): Promise<string[]> => {
    try {
        const payload = {
            deckIds: deckIds
        };

        const result = await apiClient.post<{ removedDeckId: string[] }>('/delete-decks', payload);
        return result.removedDeckId;
    } catch (error) {
        console.error('Error deleting decks:', error);
        throw error;
    }
};

export const toggleFavouriteDeck = async (deckId: string, isFavorite: boolean): Promise<void> => {
    try {
        const result = await apiClient.put<{ success: boolean, message: string }>(`/toggle-deck-favorite/${deckId}`, {
            isFavorite,
        });

        if (!result.success) {
            console.error('Failed to toggle deck favorite:', result.message);
            throw new Error(`Failed to toggle deck favorite: ${result.message}`);
        }

        return;
    } catch (error) {
        console.error('Error toggling deck favorite:', error);
        throw error;
    }
};

export const saveDeckToServer = async (deckData: IDeckData) => {
    try {
        const payload = {
            deck: {
                id: deckData.deckID || uuid(),
                // userId: userId,
                deck: {
                    deckJSON: deckData.deck,
                    name: deckData.metadata?.name || 'Untitled Deck',
                    favourite: false,
                    // deckLink: deckLink,
                    isBuiltInDeck: deckData.isBuiltInDeck || false,
                    source: deckData.deckSource,
                    ink_colors: deckData.ink_colors,
                }
            }
        };

        const data = await apiClient.post<{ success: boolean, message?: string, error?: string, deck?: IDeckDetailedData }>(`/save-deck`, payload);
        if (!data.success) {
            // Handle both 'error' and 'message' fields for backward compatibility
            const errorMessage = data.error || data.message || 'Unknown error';
            throw new Error('Error when attempting to save deck. ' + errorMessage);
        }
        if (!data.deck) {
            throw new Error('Deck data not returned from server');
        }
        return data.deck.id;
    } catch (error) {
        throw error instanceof Error ? error : new Error(String(error));
    }
};

export type EditDeckResult = { success: true; deckId: string } | { success: false; message: string };

/**
 * Edits an existing deck. Backend returns 409 for no changes / duplicate.
 * Uses normal post(); catches errors and returns a result so the UI can show the message
 * in the modal (same pattern as other flows) without triggering the dev error overlay.
 */
export const editDeckOnServer = async (
    deckId: string,
    payload: { name: string; deckJSON: unknown[]; contentDeckId: string; ink_colors?: string[] }
): Promise<EditDeckResult> => {
    try {
        const data = await apiClient.post<{ success: boolean; message?: string; deck?: { id: string } }>(
            `/edit-deck/${encodeURIComponent(deckId)}`,
            payload
        );
        if (!data.success || !data.deck?.id) {
            throw new Error(data?.message || 'Deck data not returned from server');
        }
        return { success: true, deckId: data.deck.id };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Couldn\'t save deck. Please try again.';
        return { success: false, message };
    }
};

/**
 * Retrieves a deck by its ID
 * @param deckId Deck ID to retrieve
 * @returns Promise that resolves to the deck data
 */
export const getDeckFromServer = async (deckId: string): Promise<IDeckDetailedData> => {
    try {
        const data = await apiClient.get<{ deck: IDeckDetailedData }>(`/get-deck/${deckId}`);
        return data.deck;
    } catch (error) {
        console.error('Error getting deck:', error);
        throw error;
    }
};

/**
 * Restores a soft-deleted deck by re-saving it via the save-deck endpoint.
 * The backend's saveDeckAsync detects the existing deleted deck and un-deletes it.
 *
 * TODO: Replace this workaround with a dedicated POST /restore-deck endpoint on the
 * backend. The current approach re-uses /save-deck which re-prepends userId to the ID,
 * requiring the client to strip the prefix first — a fragile coupling to the backend's
 * ID format. A dedicated endpoint would accept the full composite deckId directly.
 */
export const restoreDeckOnServer = async (deck: IDeckDetailedData): Promise<void> => {
    // The deck.id is the full composite ID (e.g. "dev_exe66-zyzkeu").
    // The save-deck endpoint prepends userId again, so we need the content-only
    // portion (e.g. "zyzkeu"). Strip the "userId-" prefix.
    const prefix = deck.userId ? deck.userId + "-" : "";
    const contentId = prefix && deck.id.startsWith(prefix)
        ? deck.id.slice(prefix.length)
        : deck.id;

    const payload = {
        deck: {
            id: contentId,
            deck: {
                deckJSON: deck.deck.deckJSON,
                name: deck.deck.name,
                favourite: deck.deck.favourite ?? false,
                isBuiltInDeck: false,
                ink_colors: deck.deck.ink_colors ?? [],
                source: deck.deck.source ?? "Lorcana",
            },
        },
    };
    const data = await apiClient.post<{ success: boolean; message?: string }>("/save-deck", payload);
    if (!data.success) {
        throw new Error(data.message ?? "Failed to restore deck");
    }
};

export const getDeckStatsFromServer = async (deckId: string): Promise<IDeckStatsEntity | null> => {
    try {
        const data = await apiClient.get<{ success: boolean; stats: IDeckStatsEntity | null }>(`/get-deck-stats/${deckId}`);
        return data.stats;
    } catch (error) {
        console.error('Error getting deck stats:', error);
        throw error;
    }
};

export const getDeckStatsBatchFromServer = async (deckIds: string[]): Promise<IDeckStatsEntity[]> => {
    try {
        const data = await apiClient.post<{ success: boolean; stats: IDeckStatsEntity[] }>("/get-deck-stats-batch", { deckIds });
        return data.stats;
    } catch (error) {
        console.error('Error getting deck stats batch:', error);
        throw error;
    }
};

export const getDeckStatIdsFromServer = async (): Promise<string[]> => {
    try {
        const data = await apiClient.get<{ success: boolean; deckIds: string[] }>('/get-deck-stat-ids');
        return data.deckIds;
    } catch (error) {
        console.error('Error getting deck stat ids:', error);
        throw error;
    }
};
