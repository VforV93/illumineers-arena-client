import React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/app/_components/ui/select';
import { StoredDeck } from '../Cards/CardTypes';
import { cn } from '@/lib/utils';

interface IFavoriteDeckSelectorProps {
    savedDecks: StoredDeck[];
    favouriteDeck: string;
    setFavouriteDeck: (deckId: string) => void;
    className?: string;
}

function DeckOptionContent({ deck }: { deck: StoredDeck }) {
    return (
        <span className="flex w-full items-center justify-between gap-2">
            <span className="truncate">{deck.name}</span>
            {deck.ink_colors?.length ? (
                <span className="flex shrink-0 items-center gap-0.5">
                    {deck.ink_colors.map((color, index) => (
                        <span
                            key={`${deck.deckID}-${color}-${index}`}
                            className={cn(
                                'h-6 w-6 shrink-0 rounded-sm bg-cover bg-center bg-no-repeat',
                                index > 0 && '-ml-2'
                            )}
                            style={{
                                backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                zIndex: deck.ink_colors.length - index,
                            }}
                            title={color.charAt(0).toUpperCase() + color.slice(1)}
                        />
                    ))}
                </span>
            ) : null}
        </span>
    );
}

const FavoriteDeckSelector: React.FC<IFavoriteDeckSelectorProps> = ({
    savedDecks,
    favouriteDeck,
    setFavouriteDeck,
    className,
}) => {
    const selectedDeck = savedDecks.find((d) => d.deckID === favouriteDeck);

    return (
        <div className={cn('w-full mb-4', className)}>
            <Select
                value={favouriteDeck || undefined}
                onValueChange={setFavouriteDeck}
                disabled={savedDecks.length === 0}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Favorite Decks">
                        {selectedDeck ? (
                            <DeckOptionContent deck={selectedDeck} />
                        ) : null}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {savedDecks.length === 0 ? (
                        <SelectItem value="__no_decks__" disabled>
                            No saved decks found
                        </SelectItem>
                    ) : (
                        savedDecks.map((deck) => (
                            <SelectItem key={deck.deckID} value={deck.deckID}>
                                <DeckOptionContent deck={deck} />
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>
        </div>
    );
};

export default FavoriteDeckSelector;
