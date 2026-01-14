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


// const ALLOWED_ROOT_KEYS = ['metadata', 'deck', 'deckID', 'deckSource', 'deckList'];
// const ALLOWED_METADATA_KEYS = ['name', 'author'];
const ALLOWED_CARD_KEYS = ['id', 'count', 'internal_name', 'ink_colors', 'type', 'variant_card_id'];
const CARD_ID_REGEX = /^\d{1,3}[a-z]?_[A-Z]{3}$/;
const MAX_JSON_SIZE = 5000;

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

export const validateDeckJSON = (jsonString: string): DeckJSON | null => {
    // remove unnecessary whitespace
    jsonString = jsonString.replace(/\s+/g, ' ').trim();

    // Limit string length
    if (jsonString.length > MAX_JSON_SIZE) {
        return null;
    }

    // Remove unnecessary unicodes.
    // This approach only allows alphanumeric, punctuation and basic JSON structural characters
    jsonString = jsonString.replace(/[^\x20-\x7E]|[^\w\s\{\}\[\]:"',\.\-_]/g, '');

    try {
        // Try to parse as JSON with a size limit
        let deckData = JSON.parse(jsonString);
        // Verify the object only contains allowed keys at the root level and normalize it
        // const rootCheck = hasOnlyAllowedKeys(deckData, ALLOWED_ROOT_KEYS);
        // if (!rootCheck.isValid) {
        //     return null;
        // }
        // deckData = rootCheck.normalizedObj;

        // Check if metadata contains required fields and only allowed keys
        // const metadataCheck = hasOnlyAllowedKeys(deckData.metadata as Record<string, unknown>, ALLOWED_METADATA_KEYS);
        // if (!metadataCheck.isValid) {
        //     return null;
        // }
        // const metadata = metadataCheck.normalizedObj;

        // if (!metadata.name || typeof metadata.name !== 'string') {
        //     return null;
        // }
        // deckData.metadata = metadata as typeof deckData.metadata;


        // Validate deck array
        if (!Array.isArray(deckData) || deckData.length === 0) {
            return null;
        }
        // Ensure all deck entries have id and count, and follow the format
        const normalizedDeck = [];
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
            normalizedDeck.push(deckCard as typeof card);
        }
        deckData = normalizedDeck;

        // If we got here, the JSON structure is valid with normalized keys
        return { deck: deckData } as DeckJSON;
    } catch (error) {
        // JSON parsing failed
        return null;
    }
};

/**
 * Attempts to parse input as either a deck URL or deck JSON
 * @param input - String containing either a URL or JSON
 * @returns Object with the input type and the parsed deck if valid
 */
export const parseInputAsDeckData = (input: string | DeckJSON): {
    type: 'url' | 'json' | 'invalid',
    data: DeckJSON | null
} => {
    // if (typeof input === 'string') {
    //     if (input.includes('swustats.net') || input.includes('swudb.com') || input.includes('sw-unlimited-db.com')) {
    //         return { type: 'url', data: null };
    //     }
    // }

    const json = JSON.stringify(input);
    const jsonData = validateDeckJSON(json);
    if (jsonData) {
        return { type: 'json', data: jsonData };
    }
   
    return { type: 'invalid', data:null }
};
