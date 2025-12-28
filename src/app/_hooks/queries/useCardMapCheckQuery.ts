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

export const useCardMapCheckQuery = ({
    deckList,
    deckTitle,
}: UseDeckListDataOptions) => {
    return useQuery<[IDeckData, string[]]>({
        queryKey: CARD_QUERY_KEYS.DECK_LIST(deckTitle, deckList),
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
                deckID: `lorcana-${Date.now()}`, // Generate a unique ID
                deckList,
                isBuiltInDeck: false,
                ink_colors: [...new Set(deck.map(card => card.ink_colors).flat())]
            };

            return [deckData, notFoundCards];
        },
    });
};


