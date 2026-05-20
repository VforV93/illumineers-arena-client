import { useState, useCallback, useEffect } from 'react';

/** Default localStorage key — used by Quick Match */
export const LAST_SELECTED_DECK_STORAGE_KEY = 'last_selected_deck';
/** Separate localStorage key for Ranked queue */
export const LAST_SELECTED_DECK_RANKED_STORAGE_KEY = 'last_selected_deck_ranked';
/** Bot (Morph) custom deck — Play vs Bot tab */
export const LAST_SELECTED_BOT_MORPH_DECK_STORAGE_KEY = 'last_selected_bot_morph_deck';

/**
 * Hook to manage favourite deck selection using localStorage.
 * Pass a custom `storageKey` to keep separate selections per queue type.
 */
export const useFavouriteDeck = (
    availableDecks?: { deckID: string }[],
    storageKey: string = LAST_SELECTED_DECK_STORAGE_KEY,
) => {
    const getStoredFavouriteDeck = useCallback((): string => {
        if (typeof window === 'undefined') return '';
        return localStorage.getItem(storageKey) || '';
    }, [storageKey]);

    const setStoredFavouriteDeck = useCallback((deckId: string): void => {
        if (typeof window === 'undefined') return;
        localStorage.setItem(storageKey, deckId);
    }, [storageKey]);

    const [favouriteDeck, setFavouriteDeckState] = useState<string>(() => getStoredFavouriteDeck());

    // Update favouriteDeck if the stored value doesn't exist in available decks
    useEffect(() => {
        if (availableDecks && availableDecks.length > 0) {
            const stored = getStoredFavouriteDeck();
            const exists = availableDecks.some(deck => deck.deckID === stored);
            if (stored && !exists) {
                // Clear invalid favourite deck
                setFavouriteDeckState('');
                localStorage.removeItem(storageKey);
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

