import { useState } from 'react';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface UseFavouriteDeckStateParams {
    savedDecks?: StoredDeck[];
    externalFavouriteDeck?: string;
    externalSetFavouriteDeck?: (deckId: string) => void;
}

export const useFavouriteDeckState = ({
    savedDecks,
    externalFavouriteDeck,
    externalSetFavouriteDeck,
}: UseFavouriteDeckStateParams) => {
    const safeSavedDecks = savedDecks || [];

    const [internalFavouriteDeck, setInternalFavouriteDeck] = useState<string>('');
    const rawFavouriteDeck =
        externalFavouriteDeck !== undefined
            ? externalFavouriteDeck
            : internalFavouriteDeck;

    const favouriteDeck = safeSavedDecks.some(
        (deck) => deck.deckID === rawFavouriteDeck
    )
        ? rawFavouriteDeck
        : '';

    const setFavouriteDeck =
        externalSetFavouriteDeck || setInternalFavouriteDeck;

    return {
        savedDecks: safeSavedDecks,
        favouriteDeck,
        setFavouriteDeck,
    };
};

