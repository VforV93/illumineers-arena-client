import { DeckJSON, parseInputAsDeckData } from '@/app/_utils/checkJson';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { DeckValidationFailureReason } from '@/app/_validators/DeckValidation/DeckValidationTypes';

export type ParsedBotDeckResult =
    | { ok: true; deck: DeckJSON['deck']; deckID?: string }
    | { ok: false; message: string; details?: string | Record<string, boolean> };

export function parseDeckFromSelection(
    deckId: string | undefined,
    savedDecks: StoredDeck[],
    emptyMessage: string
): ParsedBotDeckResult {
    if (!deckId) {
        return { ok: false, message: emptyMessage };
    }

    const selectedDeck = savedDecks.find((deck) => deck.deckID === deckId);
    if (!selectedDeck?.deckJSON) {
        return { ok: false, message: emptyMessage };
    }

    try {
        const parsedInput = parseInputAsDeckData(selectedDeck.deckJSON as unknown as DeckJSON);
        if (parsedInput.type !== 'json' || !parsedInput.data) {
            return { ok: false, message: 'Incorrect deck format.' };
        }

        return {
            ok: true,
            deck: parsedInput.data.deck,
            ...(selectedDeck.deckID != null && { deckID: selectedDeck.deckID }),
        };
    } catch (error) {
        const details =
            error instanceof Error && error.message.includes('403')
                ? { [DeckValidationFailureReason.DeckSetToPrivate]: true }
                : 'Couldn\'t parse deck. Deck is invalid.';
        return { ok: false, message: 'Deck Validation Error', details };
    }
}
