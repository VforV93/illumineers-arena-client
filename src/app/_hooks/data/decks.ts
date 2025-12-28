// Deck-related API helpers, grouped under the data layer

import {
    IDeckDetailedData,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IDeckData } from '@/app/_hooks/data/cards';
import { IUser } from '@/app/_contexts/UserTypes';
import { apiClient } from './apiClient';
import { v4 as uuid } from 'uuid';

/**
 * Loads decks from the server
 * @returns Promise that resolves to the array of decks
 */
export const loadDecks = async (user: IUser): Promise<StoredDeck[]> => {
    try {
        const payload = {
            user,
        };

        const result = await apiClient.post<StoredDeck[]>('/api/get-decks', payload);
        return result;
    } catch (error: unknown) {
        console.error('Error loading decks:', error);
        throw error;
    }
};

export const deleteDecks = async (deckIds: string[], user: IUser): Promise<string[]> => {
    try {
        const payload = {
            user,
            deckIds: deckIds
        };

        const result = await apiClient.post<{ removedDeckId: string[] }>('/api/delete-decks', payload);
        return result.removedDeckId;
    } catch (error) {
        console.error('Error deleting decks:', error);
        throw error;
    }
};

export const toggleFavouriteDeck = async (deckId: string, isFavorite: boolean, user: IUser): Promise<void> => {
    try {
        const result = await apiClient.put<{ success: boolean, message: string }>(`/api/deck/${deckId}/favorite`, {
            isFavorite,
            user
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

export const saveDeckToServer = async (deckData: IDeckData, deckLink: string, user: IUser | null) => {
    try {
        const payload = {
            user,
            deck: {
                id: deckData.deckID || uuid(),
                userId: user?.id,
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

        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/save-deck`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            credentials: 'include'
        });
        const returnedData = await response.json();
        if (!response.ok) {
            const error = await response.json();
            console.error('Error saving deck to server:', error);
            throw new Error('Error when attempting to save deck. '+ error);
        }
        return returnedData.deck.id;
    } catch (error) {
        console.log(error);
        return null;
    }
};

/**
 * Retrieves a deck by its ID
 * @param deckId Deck ID to retrieve
 * @param user
 * @returns Promise that resolves to the deck data
 */
export const getDeckFromServer = async (deckId: string, user: IUser): Promise<IDeckDetailedData> => {
    try {
        const payload = {
            user
        };
        const data = await apiClient.post<{ deck: IDeckDetailedData }>(`/api/get-deck/${deckId}`, payload);
        return data.deck;
    } catch (error) {
        console.error('Error getting deck:', error);
        throw error;
    }
};


