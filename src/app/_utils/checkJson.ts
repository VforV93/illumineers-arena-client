/**
 * Interface for deck JSON structure
 */
export interface DeckJSON {
    deck: {
        id: string;
        count: number;
        internal_name: string;
        ink_colors: string[];
        type: string;
        variant_card_id?: string;
    }[]
}

type DeckCardInput = DeckJSON['deck'][number];

// const ALLOWED_ROOT_KEYS = ['metadata', 'deck', 'deckID', 'deckSource', 'deckList'];
// const ALLOWED_METADATA_KEYS = ['name', 'author'];
const ALLOWED_CARD_KEYS = ['id', 'count', 'internal_name', 'ink_colors', 'type', 'variant_card_id'];
const CARD_ID_REGEX = /^\d{1,3}[a-z]?_[A-Z]{3}$/;
/** Pasted JSON only — saved deck arrays are validated in memory without this cap. */
const MAX_JSON_STRING_SIZE = 128_000;

/**
 * Validates if a card ID follows the expected format (CCC_###)
 * @param id - Card ID to validate
 * @returns boolean indicating if the ID is valid
 */
const isValidCardId = (id: string): boolean => {
    return CARD_ID_REGEX.test(id);
};


/**
 * Checks if an object only contains allowed keys (case-insensitive) and normalizes them
 * @param obj - Object to check
 * @param allowedKeys - Array of allowed key names in proper case format
 * @returns An object containing a boolean indicating if only allowed keys are present and the normalized object
 */
const hasOnlyAllowedKeys = <T extends Record<string, unknown>>(
    obj: T,
    allowedKeys: string[]
): { isValid: boolean; normalizedObj: Record<string, unknown> } => {
    const normalizedObj: Record<string, unknown> = {};
    const allowedKeysLower = allowedKeys.map(key => key.toLowerCase());

    for (const key of Object.keys(obj)) {
        const keyLower = key.toLowerCase();
        const allowedKeyIndex = allowedKeysLower.indexOf(keyLower);

        if (allowedKeyIndex === -1) {
            // Key not found in allowed keys (case-insensitive)
            return { isValid: false, normalizedObj: {} };
        }

        // Use the proper case from allowedKeys
        const normalizedKey = allowedKeys[allowedKeyIndex];
        normalizedObj[normalizedKey] = obj[key];
    }

    return { isValid: true, normalizedObj };
};

const normalizeDeckCardArray = (deckData: unknown): DeckJSON | null => {
    if (!Array.isArray(deckData) || deckData.length === 0) {
        return null;
    }

    const normalizedDeck: DeckCardInput[] = [];
    for (const card of deckData) {
        const cardCheck = hasOnlyAllowedKeys(card as Record<string, unknown>, ALLOWED_CARD_KEYS);
        if (!cardCheck.isValid) {
            return null;
        }
        const deckCard = cardCheck.normalizedObj;

        if (!deckCard.id || typeof deckCard.id !== 'string' ||
            deckCard.count === undefined || typeof deckCard.count !== 'number' ||
            !isValidCardId(deckCard.id as string)) {
            return null;
        }
        normalizedDeck.push(deckCard as DeckCardInput);
    }

    return { deck: normalizedDeck };
};

export const validateDeckJSON = (jsonString: string): DeckJSON | null => {
    // remove unnecessary whitespace
    jsonString = jsonString.replace(/\s+/g, ' ').trim();

    // Limit string length for pasted JSON payloads
    if (jsonString.length > MAX_JSON_STRING_SIZE) {
        return null;
    }

    // Remove unnecessary unicodes.
    // This approach only allows alphanumeric, punctuation and basic JSON structural characters
    jsonString = jsonString.replace(/[^\x20-\x7E]|[^\w\s\{\}\[\]:"',\.\-_]/g, '');

    try {
        let deckData: unknown = JSON.parse(jsonString);

        if (!Array.isArray(deckData) && deckData && typeof deckData === 'object' && Array.isArray((deckData as DeckJSON).deck)) {
            deckData = (deckData as DeckJSON).deck;
        }

        return normalizeDeckCardArray(deckData);
    } catch {
        // JSON parsing failed
        return null;
    }
};

export type ParseDeckInput = string | DeckJSON | DeckJSON['deck'];

/**
 * Attempts to parse input as either a deck URL or deck JSON
 * @param input - Saved deck card list, wrapped deck JSON, or raw JSON string
 * @returns Object with the input type and the parsed deck if valid
 */
export const parseInputAsDeckData = (input: ParseDeckInput | null | undefined): {
    type: 'url' | 'json' | 'invalid',
    data: DeckJSON | null
} => {
    // if (typeof input === 'string') {
    //     if (input.includes('swustats.net') || input.includes('swudb.com') || input.includes('sw-unlimited-db.com')) {
    //         return { type: 'url', data: null };
    //     }
    // }

    if (input == null || input === '') {
        return { type: 'invalid', data: null };
    }

    if (Array.isArray(input)) {
        const jsonData = normalizeDeckCardArray(input);
        return jsonData ? { type: 'json', data: jsonData } : { type: 'invalid', data: null };
    }

    if (typeof input === 'object' && Array.isArray(input.deck)) {
        const jsonData = normalizeDeckCardArray(input.deck);
        return jsonData ? { type: 'json', data: jsonData } : { type: 'invalid', data: null };
    }

    if (typeof input === 'string') {
        const jsonData = validateDeckJSON(input);
        return jsonData ? { type: 'json', data: jsonData } : { type: 'invalid', data: null };
    }

    return { type: 'invalid', data: null };
};
