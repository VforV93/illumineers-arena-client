import { useQuery } from '@tanstack/react-query';
import {
    DeckSource,
    ICardMapEntry,
    IDeckCard,
    IDeckData,
    fetchCardMap,
} from '@/app/_hooks/data/cards';
import { generateDeterministicDeckID } from '@/app/_utils/DeckStorageUtils';
import { CARD_QUERY_KEYS } from './queryKeys';

interface UseDeckListDataOptions {
    deckList: string;
    deckTitle: string;
    fetchAll?: boolean;
    enabled?: boolean;
}

/** Combining acute (é) and grave (è) — only these are kept. All other diacritics are stripped. */
const COMBINING_ACUTE = '\u0301';
const COMBINING_GRAVE = '\u0300';

/**
 * Normalizes a title for matching: keeps only acute and grave (é, è). Strips all other
 * diacritics (macron ā, tilde ñ, circumflex ê, diaeresis ë, etc.) so "Te Kā" matches "Te Ka".
 */
function normalizeTitleForMatching(title: string): string {
    const nfd = title.normalize('NFD');
    // Remove all combining marks except acute and grave
    return nfd.replace(/\p{M}/gu, (m) =>
        m === COMBINING_ACUTE || m === COMBINING_GRAVE ? m : ''
    );
}

const findCardByNames = (cardMap: ICardMapEntry[], cardName: string, cardSubtitle: string): ICardMapEntry | null => {
    const nName = normalizeTitleForMatching(cardName).toLowerCase();
    const nSubtitle = normalizeTitleForMatching(cardSubtitle).toLowerCase();
    return cardMap.find(card =>
        normalizeTitleForMatching(card.name).toLowerCase() === nName &&
        (card.subtitle ? normalizeTitleForMatching(card.subtitle).toLowerCase() : '') === nSubtitle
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


