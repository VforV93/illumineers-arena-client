import {
    DisplayDeck,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IUser } from '@/app/_contexts/UserTypes';
import type { IDeckCard } from '@/app/_hooks/data/cards';

/**
 * Deterministic deck ID from card list (same composition => same id).
 * Used for add-deck and edit-deck; backend expects this value as contentDeckId.
 */
export const generateDeterministicDeckID = (deck: IDeckCard[]): string => {
    const sorted = [...deck].sort((a, b) => a.id.localeCompare(b.id));
    const deckString = sorted.map((c) => `${c.id}:${c.count}`).join('|');
    let hash = 5381;
    for (let i = 0; i < deckString.length; i++) {
        hash = ((hash << 5) + hash) + deckString.charCodeAt(i);
    }
    return (hash >>> 0).toString(36);
};

/**
 * Gets user information for a payload, using anonymous user if none provided
 * @param {Object} user - Optional user object
 * @return {Object} The user object to use in payloads
 */
export const getUserPayload = (user: IUser | null): object => {
    if (user) {
        return user;
    }

    const anonymousId = localStorage.getItem('anonymousUserId');
    return {
        id: anonymousId,
        username: 'anonymous ' + anonymousId?.substring(0, 6),
    };
}

/**
 * Converts stored decks to display format
 * @param storedDecks Array of stored decks
 * @returns Array of display decks
 */
export const convertToDisplayDecks = (storedDecks: StoredDeck[]): DisplayDeck[] => {
    return storedDecks.map(deck => ({
        deckJSON: deck.deckJSON,
        isBuiltInDeck: deck.isBuiltInDeck,
        deckID: deck.deckID || '', // Ensure deckID exists
        metadata: { name: deck.name },
        favourite: deck.favourite,
        source: deck.source,
        ink_colors: deck.ink_colors,
        setCode: deck.setCode,
        unimplementedCards: deck.unimplementedCards,
        gameFormats: deck.gameFormats || [],
    }));
};