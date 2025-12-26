// Card/deck parsing helpers (deck lists, card map, etc.)

import { apiClient } from './apiClient';

export interface IDeckMetadata {
    name: string;
    author?: string;
}

export interface IDeckCard {
    id: string;
    count: number;
    internal_name: string;
    ink_colors: string[];
    type: string;
    variant_card_id?: string;
}

export interface ICardMapEntry {
    id: string;
    internal_name: string;
    name: string;
    subtitle?: string;
    set: string;
    ink_colors: string[];
    ink_cost: number;
    type: string;
}

export enum DeckSource {
    NotSupported = 'NotSupported',
    Lorcana = 'Lorcana'
}

export interface IDeckData {
    metadata: IDeckMetadata;
    deck: IDeckCard[];
    deckSource: DeckSource;
    deckID: string;
    deckList: string;
    ink_colors: string[];
    favourite?: boolean;
    isBuiltInDeck?: boolean;
}

export const fetchCardMap = async (): Promise<ICardMapEntry[]> => {
    try {
        const response = await apiClient.get<ICardMapEntry[]>('/api/get-card-map');
        return response;
    } catch (error) {
        console.error('Error fetching card map:', error);
        throw error;
    }
};