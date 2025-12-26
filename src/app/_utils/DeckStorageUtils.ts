import {
    DisplayDeck,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IUser } from '@/app/_contexts/UserTypes';
import { Session } from 'next-auth';
import {
    loadDecks as loadDecksData,
} from '@/app/_hooks/data/decks';


/* Secondary functions */
/**
 * Fetches decks based on authentication status
 * - For authenticated users: loads from server
 * - For anonymous users: loads from local storage
 *
 * @param SessionUser the session user with userId
 * @param user The current user (or null if anonymous)
 * @param options Configuration options for the fetch operation
 * @returns Promise that resolves to an array of decks in the requested format
 */
export const retrieveDecksForUser = async <T extends 'stored' | 'display' = 'stored'>(
    SessionUser: Session['user'] | undefined,
    user: IUser | null,
    options?: {
        format?: T;
        setDecks?: T extends 'display'
            ? (decks: DisplayDeck[]) => void
            : React.Dispatch<React.SetStateAction<StoredDeck[]>>,
        setFirstDeck?: React.Dispatch<React.SetStateAction<string>>;
    }
) => {
    try {
        // Get decks based on authentication status
        // IMPORTANT: We need SessionUser?.userId to be set because the JWT token must contain userId
        // for the server to authenticate properly. The userId is set in the session via update() 
        // after getUserFromServer() completes.
        const isAuthenticated = SessionUser?.userId && user?.authenticated;
        const decks = isAuthenticated ? await loadDecksData(user) : [];

        // Sort decks with favorites first
        const sortedDecks = decks.sort((a, b) => {
            if (a.favourite && !b.favourite) return -1;
            if (!a.favourite && b.favourite) return 1;
            return 0;
        });

        // Convert to display format if requested
        const finalDecks = options?.format === 'display'
            ? convertToDisplayDecks(sortedDecks) as DisplayDeck[]
            : sortedDecks as StoredDeck[];

        if (options?.setDecks) {
            // we need to use type assertion.
            if (options.format === 'display') {
                (options.setDecks as React.Dispatch<React.SetStateAction<DisplayDeck[]>>)(finalDecks as DisplayDeck[]);
            } else {
                (options.setDecks as React.Dispatch<React.SetStateAction<StoredDeck[]>>)(finalDecks as StoredDeck[]);
            }
        }

        // Set first deck as selected if we have decks and a setter
        if (options?.setFirstDeck && decks.length > 0) {
            options.setFirstDeck(decks[0].deckID);
        }
    } catch (err) {
        console.error('Error fetching decks:', err);
        throw err;
    }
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
        ink_colors: deck.ink_colors
    }));
};