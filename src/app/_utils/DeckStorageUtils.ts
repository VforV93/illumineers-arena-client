import {
    DisplayDeck,
    IDeckDetailedData,
    StoredDeck
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { IDeckData } from '@/app/_utils/fetchDeckData';
import { IUser, Preferences } from '@/app/_contexts/UserTypes';
import { Session } from 'next-auth';
import { apiClient } from '@/app/_utils/apiClient';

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
            ? React.Dispatch<React.SetStateAction<DisplayDeck[]>>
            : React.Dispatch<React.SetStateAction<StoredDeck[]>>;
        setFirstDeck?: React.Dispatch<React.SetStateAction<string>>;
    }
) => {
    try {
        // Get decks based on authentication status
        const decks = SessionUser?.userId && user ? await loadDecks(user) : loadSavedDecks();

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


/* Server */
export const getUserFromServer = async(): Promise<{ id: string, username: string, showWelcomeMessage: boolean, preferences: Preferences }> =>{
    try {
        const decks = loadSavedDecks();
        const payload = {
            decks: decks
        }
        
        // Use the centralized API client
        const result = await apiClient.post<{ user: { id: string, username: string, showWelcomeMessage: boolean, preferences: Preferences } }>('/api/get-user', payload);

        loadSavedDecks();
        return result.user;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export const getUsernameChangeInfoFromServer = async(user: IUser): Promise<{
    canChange: boolean;
    message: string;
    typeOfMessage: string;
}> => {
    try {
        const payload = {
            user
        };
        
        const data = await apiClient.post<{ result: { canChange: boolean, message: string, typeOfMessage: string, nextChangeAllowedAt?: string } }>('/api/get-change-username-info', payload);

        // Format a detailed message with the date if available
        let formattedMessage = data.result.message || '';
        if (data.result.nextChangeAllowedAt) {
            const date = new Date(data.result.nextChangeAllowedAt);
            const formattedDate = date.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            formattedMessage += ` (on ${formattedDate})`;
        }

        return {
            canChange: data.result.canChange,
            message: formattedMessage,
            typeOfMessage: data.result.typeOfMessage
        };
    } catch (error) {
        console.error('Error getting username change information:', error);
        throw error;
    }
}

export const setUsernameOnServer = async(user: IUser | null, username: string): Promise<string> => {
    try {
        const payload = {
            newUsername: username,
            user
        }
        
        const result = await apiClient.post<{ username: string }>('/api/change-username', payload);
        return result.username;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export const setAvatarOnServer = async(user: IUser | null, avatar: number): Promise<number> => {
    try {
        const payload = {
            newAvatar: avatar,
            user
        }
        
        const result = await apiClient.post<{ avatar: number }>('/api/change-avatar', payload);
        return result.avatar;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const setWelcomeUpdateMessage = async(user: IUser | null): Promise<boolean> => {
    try {
        const payload = {
            user
        }
        
        const result = await apiClient.post<boolean>('/api/toggle-welcome-message', payload);
        return result;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export const toggleFavouriteDeck = async(deckId: string, isFavorite: boolean, user: IUser): Promise<void> => {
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
        if (error instanceof Error && error.message.includes('Authentication error')) {
            updateDeckFavoriteInLocalStorage(deckId);
        } else {
            throw error;
        }
    }
}

// export const saveDeckToServer = async (deckData: IDeckData | DeckJSON, deckLink: string, user: IUser | null,) => {
//     try {
//         const payload = {
//             user,
//             deck: {
//                 id: deckData.deckID || uuid(), // Use existing ID or generate new one
//                 userId: user?.id,
//                 deck: {
//                     leader: { id: deckData.leader.id },
//                     base: { id: deckData.base.id },
//                     name: deckData.metadata?.name || 'Untitled Deck',
//                     favourite: false,
//                     deckLink: deckLink,
//                     deckLinkID: deckData.deckID, // Use existing ID or generate new one
//                     source: deckData.deckSource || (deckLink.includes('swustats.net') ? 'SWUSTATS' : 'SWUDB')
//                 }
//             }
//         };

//         const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/save-deck`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(payload),
//             credentials: 'include'
//         });
//         const returnedData = await response.json();
//         if (!response.ok) {
//             const error = await response.json();
//             console.error('Error saving deck to server:', error);
//             throw new Error('Error when attempting to save deck. '+ error);
//         }
//         return returnedData.deck.id;
//     } catch (error) {
//         console.log(error);
//         return null;
//     }
// };

/**
 * Loads decks from the server
 * @returns Promise that resolves to the array of decks
 */
export const loadDecks = async (user: IUser): Promise<StoredDeck[]> => {
    try {
        const decks = loadSavedDecks();
        const payload = {
            user,
            decks: decks
        }
        
        const result = await apiClient.post<StoredDeck[]>('/api/get-decks', payload);
        loadSavedDecks();
        return result;
    } catch (error: unknown) {
        console.log(error);
        // For 403 errors, return local decks instead of throwing
        if (error instanceof Error && error.message && error.message.includes('403')) {
            const decks = loadSavedDecks();
            return decks;
        }
        throw error;
    }
};

export const deleteDecks = async (deckIds: string[], user: IUser): Promise<string[]> => {
    try {
        const payload = {
            user,
            deckIds: deckIds
        }
        
        const result = await apiClient.post<{ removedDeckLinks: string[] }>('/api/delete-decks', payload);
        return result.removedDeckLinks;
    } catch (error) {
        console.error('Error deleting decks:', error);
        // For 401 errors, remove from localStorage and return empty array
        if (error instanceof Error && error.message.includes('Authentication failed')) {
            for (const deck of deckIds) {
                removeDeckFromLocalStorage(deck);
            }
            return [];
        }
        throw error;
    }
}

/**
 * Loads saved decks from localStorage will become depricated at some point.
 * @returns Array of stored decks sorted with favorites first
 */
export const loadSavedDecks = (): StoredDeck[] => {
    try {
        const storedDecks: StoredDeck[] = [];
        // Get all localStorage keys
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            // Check if this is a deck key
            if (key && key.startsWith('lorcana_deck_')) {
                const deckID = key.replace('lorcana_deck_', '');
                const deckDataJSON = localStorage.getItem(key);

                if (deckDataJSON) {
                    const deckData = JSON.parse(deckDataJSON) as IDeckData;
                    // Add to our list with the ID for reference
                    storedDecks.push({
                        deckID: deckID,
                        name: deckData.metadata.name,
                        favourite: deckData.favourite || false,
                        deckLinkID: deckID,
                        source: deckData.deckSource,
                        deckJSON: deckData.deck,
                        ink_colors: deckData.ink_colors
                    });
                }
            }
        }
        // Sort to show favorites first
        return [...storedDecks].sort((a, b) => {
            if (a.favourite && !b.favourite) return -1;
            if (!a.favourite && b.favourite) return 1;
            return 0;
        });
    } catch (error) {
        console.error('Error loading decks from localStorage:', error);
        return [];
    }
};

/**
 * Converts stored decks to display format
 * @param storedDecks Array of stored decks
 * @returns Array of display decks
 */
export const convertToDisplayDecks = (storedDecks: StoredDeck[]): DisplayDeck[] => {
    return storedDecks.map(deck => ({
        deckJSON: deck.deckJSON,
        deckID: deck.deckID || '', // Ensure deckID exists
        metadata: { name: deck.name },
        favourite: deck.favourite,
        source: deck.source,
        ink_colors: deck.ink_colors
    }));
};

// /**
//  * Saves a deck to localStorage
//  * @param deckData Deck data we receive from a deckbuilder
//  * @param deckLink Unique url of the decks source
//  */
// export const saveDeckToLocalStorage = (deckData:IDeckData | DeckJSON | undefined, deckLink: string) => {
//     if(!deckData) return;
//     try {
//         // Save to localStorage
//         const deckKey = deckData.deckID;
//         const deckSource = deckLink.includes('swustats.net') ? 'SWUSTATS' : 'SWUDB'
//         const simplifiedDeckData = {
//             leader: { id: deckData.leader.id },
//             base: { id: deckData.base.id },
//             name: deckData.metadata?.name || 'Untitled Deck',
//             favourite: false,
//             deckLink:deckLink,
//             deckLinkID:deckKey,
//             deckID: deckKey,
//             source: deckSource
//         };
//         // Save back to localStorage
//         localStorage.setItem('swu_deck_'+deckKey, JSON.stringify(simplifiedDeckData));
//         return deckKey;
//     } catch (error) {
//         throw error;
//     }
// };

/**
 * Saves a deck list to localStorage
 * @param deckData Deck data we receive from a deckbuilder
 * @param title Title of the deck list
 */
export const saveDeckListToLocalStorage = (deckData:IDeckData | undefined) => {
    if(!deckData) return;
    try {
        // Save to localStorage
        // const deckSource = 'TEXT'
        // const simplifiedDeckData = {
        //     name: title,
        //     favourite: false,
        //     deckID: deckData.deckID,
        //     source: deckSource,
        //     deckList: deckData.deckList,
        //     deckJSON: deckData.deck,
        //     ink_colors: [...new Set(deckData.deck.map(card => card.ink_colors).flat())]
        // };
        // Save back to localStorage
        localStorage.setItem('lorcana_deck_'+deckData.deckID, JSON.stringify(deckData));
        return deckData.deckID;
    } catch (error) {
        throw error;
    }
};

/**
 * Removes a deck from localStorage
 * @param deckID ID of the deck to remove
 */
export const removeDeckFromLocalStorage = (deckID: string | string[]): void => {
    try {
        localStorage.removeItem(`lorcana_deck_${deckID}`);
    } catch (error) {
        console.error(`Error removing deck ${deckID}:`, error);
    }
};

export const convertStoredToDeckDetailedData = (storedDeck: IDeckData): IDeckDetailedData => {
    return {
        id: storedDeck.deckID,
        userId: '',
        deck:{
            name: storedDeck.metadata.name,
            favourite: storedDeck.favourite || false,
            deckJSON: storedDeck.deck,
            deckLinkID: storedDeck.deckID,
            source: storedDeck.deckSource,
            ink_colors: storedDeck.ink_colors
        }
    }
}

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
        }
        
        const data = await apiClient.post<{ deck: IDeckDetailedData }>(`/api/get-deck/${deckId}`, payload);
        return data.deck;
    } catch (error) {
        console.error('Error getting deck:', error);
        // For authentication errors, try to get deck from localStorage
        if (error instanceof Error && error.message.includes('Authentication failed')) {
            const deckDataJSON = localStorage.getItem('lorcana_deck_' + deckId);
            if (deckDataJSON) {
                return convertStoredToDeckDetailedData(JSON.parse(deckDataJSON) as IDeckData);
            }
        }
        throw error;
    }
};


/**
 * Updates the favorite status of a deck
 * @param deckID ID of the deck to update
 * @returns True if successful, false otherwise
 */
export const updateDeckFavoriteInLocalStorage = (deckID: string) => {
    try {
        const storageKey = `lorcana_deck_${deckID}`;
        const deckDataJSON = localStorage.getItem(storageKey);

        if (deckDataJSON) {
            const deckData = JSON.parse(deckDataJSON) as StoredDeck;
            deckData.favourite = !deckData.favourite;
            localStorage.setItem(storageKey, JSON.stringify(deckData));
        }
    } catch (error) {
        console.error('Error updating favorite status:', error);
    }
};