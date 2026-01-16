import { useQuery } from '@tanstack/react-query';
import {
    DeckSource,
    ICardMapEntry,
    IDeckCard,
    IDeckData,
    fetchCardMap,
} from '@/app/_hooks/data/cards';
import { CARD_QUERY_KEYS } from './queryKeys';

interface UseDeckListDataOptions {
    deckList: string;
    deckTitle: string;
    fetchAll?: boolean;
    enabled?: boolean;
}

/**
 * Generates a deterministic deck ID based on card IDs and counts
 * The same deck composition will always produce the same ID regardless of order
 */
const generateDeterministicDeckID = (deck: IDeckCard[]): string => {
    // Sort cards by id to ensure order-independence
    const sortedCards = [...deck].sort((a, b) => a.id.localeCompare(b.id));
    
    // Create a normalized string representation using only id and count
    const deckString = sortedCards.map(card => `${card.id}:${card.count}`).join('|');
    
    // Simple deterministic hash function (djb2 algorithm)
    let hash = 5381;
    for (let i = 0; i < deckString.length; i++) {
        hash = ((hash << 5) + hash) + deckString.charCodeAt(i); // hash * 33 + char
        hash = hash & hash; // Convert to 32-bit integer
    }
    
    // Convert to unsigned and then to alphanumeric base36 string
    const hashStr = (hash >>> 0).toString(36);
    
    return hashStr;
};

const findCardByNames = (cardMap: ICardMapEntry[], cardName: string, cardSubtitle: string): ICardMapEntry | null => {
    return cardMap.find(card =>
        card.name.toLowerCase() === cardName.toLowerCase() &&
        card.subtitle?.toLowerCase() === cardSubtitle.toLowerCase()
    ) || null;
};

const parseDeckList = (deckList: string): Array<{ count: number; name: string; subtitle: string }> => {
    // Normalize fancy apostrophes to standard apostrophes to match backend card map
    // Replace various apostrophe-like characters:
    // U+2018 ('), U+2019 ('), U+201B (‛), U+0060 (`), U+00B4 (´)
    const normalizedDeckList = deckList
        .replace(/[\u2018\u2019\u201B\u0060\u00B4]/g, "'")  // Curly quotes and accents
        .replace(/\u2019/g, "'");  // Extra safety for U+2019 (')
    
    const lines = normalizedDeckList.trim().split('\n');
    const cardMap = new Map<string, { count: number; name: string; subtitle: string }>();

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
            
            // Create a unique key for the card (name + subtitle)
            const cardKey = `${name}|${subtitle}`;
            
            // If card already exists, add to its count; otherwise, create new entry
            if (cardMap.has(cardKey)) {
                const existingCard = cardMap.get(cardKey)!;
                existingCard.count += count;
            } else {
                cardMap.set(cardKey, { count, name, subtitle });
            }
        }
    }

    // Convert Map values back to array
    return Array.from(cardMap.values());
};

export const useCardMapCheckQuery = ({
    deckList,
    deckTitle,
    enabled = false,
}: UseDeckListDataOptions) => {
    return useQuery<[IDeckData, string[]]>({
        queryKey: CARD_QUERY_KEYS.DECK_LIST(deckTitle, deckList),
        enabled,
        queryFn: async () => {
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
                deck,
                deckSource: DeckSource.Lorcana,
                deckID: generateDeterministicDeckID(deck),
                deckList,
                isBuiltInDeck: false,
                ink_colors: [...new Set(deck.map(card => card.ink_colors).flat())]
            };

            return [deckData, notFoundCards];
        },
    });
};


