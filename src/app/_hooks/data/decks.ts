// Deck-related API helpers, grouped under the data layer

import {
    IDeckDetailedData,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IDeckData, IDeckCard } from '@/app/_hooks/data/cards';
import { IUser } from '@/app/_contexts/UserTypes';
import { apiClient } from './apiClient';
import { v4 as uuid } from 'uuid';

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
        const result = await apiClient.put<{ success: boolean, message: string }>(`/api/deck/${deckId}/favorite`, {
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
        throw new Error(error as string);
    }
};

export interface EditDeckPayload {
    name: string;
    deckJSON: IDeckCard[];
    ink_colors?: string[];
}

/**
 * Edits a deck: server soft-deletes the existing deck and creates a new one with the given name and card list.
 * @param deckId Current deck ID to edit
 * @param payload New name, card list (deckJSON), and optional ink_colors
 * @returns Promise that resolves to the new deck ID
 */
export const editDeckOnServer = async (deckId: string, payload: EditDeckPayload): Promise<string> => {
    try {
        const body: Record<string, unknown> = {
            name: payload.name,
            deckJSON: payload.deckJSON,
        };
        if (payload.ink_colors && payload.ink_colors.length > 0) {
            body.ink_colors = payload.ink_colors;
        }
        const data = await apiClient.post<{ success: boolean; message?: string; deck?: { id: string } }>(
            `/edit-deck/${deckId}`,
            body
        );
        if (!data.success || !data.deck?.id) {
            const errorMessage = (data as { message?: string }).message ?? 'Unknown error';
            throw new Error('Error when attempting to edit deck. ' + errorMessage);
        }
        return data.deck.id;
    } catch (error) {
        console.error('Error editing deck:', error);
        throw error;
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


