import { useState, useCallback, useEffect } from 'react';

const LAST_SELECTED_DECK_STORAGE_KEY = 'last_selected_deck';

/**
 * Hook to manage favourite deck selection using localStorage
 * This is separate from the query hook since it's UI state, not server data
 */
export const useFavouriteDeck = (availableDecks?: { deckID: string }[]) => {
    const getStoredFavouriteDeck = useCallback((): string => {
        if (typeof window === 'undefined') return '';
        return localStorage.getItem(LAST_SELECTED_DECK_STORAGE_KEY) || '';
    }, []);

    const setStoredFavouriteDeck = useCallback((deckId: string): void => {
        if (typeof window === 'undefined') return;
        localStorage.setItem(LAST_SELECTED_DECK_STORAGE_KEY, deckId);
    }, []);

    const [favouriteDeck, setFavouriteDeckState] = useState<string>(() => getStoredFavouriteDeck());

    // Update favouriteDeck if the stored value doesn't exist in available decks
    useEffect(() => {
        if (availableDecks && availableDecks.length > 0) {
            const stored = getStoredFavouriteDeck();
            const exists = availableDecks.some(deck => deck.deckID === stored);
            if (stored && !exists) {
                // Clear invalid favourite deck
                setFavouriteDeckState('');
                localStorage.removeItem(LAST_SELECTED_DECK_STORAGE_KEY);
            } else if (stored && exists && favouriteDeck !== stored) {
                // Sync state with localStorage if it's valid
                setFavouriteDeckState(stored);
            }
        }
    }, [availableDecks, getStoredFavouriteDeck, favouriteDeck]);

    const setFavouriteDeck = useCallback((deckId: string | ((prev: string) => string)) => {
        setFavouriteDeckState((prev) => {
            const newValue = typeof deckId === 'function' ? deckId(prev) : deckId;
            setStoredFavouriteDeck(newValue);
            return newValue;
        });
    }, [setStoredFavouriteDeck]);

    // Only return favouriteDeck if it exists in available decks
    const validFavouriteDeck = availableDecks?.some(deck => deck.deckID === favouriteDeck) 
        ? favouriteDeck 
        : availableDecks?.[0]?.deckID || '';

    return {
        favouriteDeck: validFavouriteDeck,
        setFavouriteDeck,
    };
};

