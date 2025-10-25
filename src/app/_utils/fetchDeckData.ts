// app/_utils/fetchDeckData.ts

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
    SWUStats = 'SWUStats',
    SWUDB = 'SWUDB',
    SWUnlimitedDB = 'SWUnlimitedDB',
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
    isStructuredDeck?: boolean;
}

export const fetchDeckData = async (deckLink: string, fetchAll: boolean = true) => {
    try {
        const response = await fetch(
            `/api/swudbdeck?deckLink=${encodeURIComponent(deckLink)}`
        );
        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            if (errorData && errorData.error) {
                if (response.status === 403) {
                    throw new Error(`403: ${errorData.error}`);
                } else {
                    throw new Error(errorData.error);
                }
            } else {
                throw new Error(`Failed to fetch deck: ${response.status}`);
            }
        }

        const data: IDeckData = await response.json();
        if (!fetchAll){
            return data;
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error('Error fetching deck:', error.message);
        } else {
            console.error('Unexpected error:', error);
        }
        throw error // or throw error again
    }
};

const fetchCardMap = async (): Promise<ICardMapEntry[]> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/get-card-map`);

        if (!response.ok) {
            throw new Error(`Failed to fetch card map: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching card map:', error);
        throw error;
    }
};

const findCardByNames = (cardMap: ICardMapEntry[], cardName: string, cardSubtitle: string): ICardMapEntry | null => {
    return cardMap.find(card => 
        card.name.toLowerCase() === cardName.toLowerCase() && 
        card.subtitle?.toLowerCase() === cardSubtitle.toLowerCase()
    ) || null;
};

const parseDeckList = (deckList: string): Array<{ count: number; name: string; subtitle: string }> => {
    const lines = deckList.trim().split('\n');
    const cards: Array<{ count: number; name: string; subtitle: string }> = [];
    
    for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine) continue;
        
        // Match pattern: "2 Jasmine - Disguised" -> count: 2, name: "Jasmine", subtitle: "Disguised"
        // Also match: "2 Jasmine" -> count: 2, name: "Jasmine", subtitle: ""
        const match = trimmedLine.match(/^(\d+)\s+(.+?)(?:\s+-\s+(.+))?$/);
        if (match) {
            const count = parseInt(match[1], 10);
            const name = match[2].trim();
            const subtitle = match[3]?.trim() || '';
            cards.push({ count, name, subtitle });
        }
    }
    
    return cards;
};

export const fetchDeckListData = async (deckList: string, deckTitle: string, fetchAll: boolean = true): Promise<IDeckData> => {
    try {
        // Fetch the card map
        const cardMap = await fetchCardMap();
        
        // Parse the deck list
        const parsedCards = parseDeckList(deckList);
        
        // Convert parsed cards to deck format
        const deck: IDeckCard[] = [];
        const notFoundCards: string[] = [];
        
        for (const parsedCard of parsedCards) {
            const cardEntry = findCardByNames(cardMap, parsedCard.name, parsedCard.subtitle);
            if (cardEntry) {
                deck.push({
                    id: cardEntry.id,
                    internal_name: cardEntry.internal_name,
                    count: parsedCard.count,
                    ink_colors: cardEntry.ink_colors,
                    type: cardEntry.type
                });
            } else {
                notFoundCards.push(`${parsedCard.name} - ${parsedCard.subtitle}`);
            }
        }
        
        if (notFoundCards.length > 0) {
            console.warn('Cards not found in card map:', notFoundCards);
        }
        
        // Create deck data structure
        const deckData: IDeckData = {
            metadata: {
                name: deckTitle,
                author: undefined
            },
            deck: deck,
            deckSource: DeckSource.Lorcana,
            deckID: `lorcana-${Date.now()}`, // Generate a unique ID
            deckList: deckList,
            ink_colors: [...new Set(deck.map(card => card.ink_colors).flat())]
        };

        
        if (!fetchAll) {
            return deckData;
        }
        
        return deckData;
    } catch (error) {
        if (error instanceof Error) {
            console.error('Error fetching deck list data:', error.message);
        } else {
            console.error('Unexpected error:', error);
        }
        throw error;
    }
};

