import React, { useMemo, useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/app/_components/ui/select';
import { StoredDeck } from '../Cards/CardTypes';
import { LorcanaGameFormat } from '@/app/_constants/constants';
import { AppDialog } from '@/app/_components/ui/AppDialog';
import { FormatBadge } from '@/app/_components/ui/badge';
import { cn } from '@/lib/utils';

interface IFavoriteDeckSelectorProps {
    savedDecks: StoredDeck[];
    favouriteDeck: string;
    setFavouriteDeck: (deckId: string) => void;
    className?: string;
}

function DeckOptionContent({ deck }: { deck: StoredDeck }) {
    const rawFormat = (deck as unknown as { format?: LorcanaGameFormat | LorcanaGameFormat[] }).format;
    const formats: LorcanaGameFormat[] = Array.isArray(rawFormat)
        ? rawFormat
        : rawFormat
            ? [rawFormat]
            : [LorcanaGameFormat.Constructed, LorcanaGameFormat.NextSetPreview, LorcanaGameFormat.Infinity];

    return (
        <span className="flex w-full items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
                {deck.ink_colors?.length ? (
                    <span className="flex shrink-1 items-center gap-0.5">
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
                <span className="truncate">{deck.name}</span>
            </span>
            <span className="flex shrink-0 items-center justify-end gap-1">
                {formats.map((format) => (
                    <FormatBadge
                        key={format}
                        format={format}
                        className="text-[10px]"
                    />
                ))}
            </span>
        </span>
    );
}

const FavoriteDeckSelector: React.FC<IFavoriteDeckSelectorProps> = ({
    savedDecks,
    favouriteDeck,
    setFavouriteDeck,
    className,
}) => {
    const [showAllDecks, setShowAllDecks] = useState(false);
    const selectedDeck = savedDecks.find((d) => d.deckID === favouriteDeck);

    const { primaryDecks, remainingDecks, builtInDecks, customDecks } = useMemo(() => {
        const primary = savedDecks.slice(0, 5);
        const remaining = savedDecks.slice(5);
        const builtIn = savedDecks.filter((deck) => deck.isBuiltInDeck);
        const custom = savedDecks.filter((deck) => !deck.isBuiltInDeck);

        return {
            primaryDecks: primary,
            remainingDecks: remaining,
            builtInDecks: builtIn,
            customDecks: custom,
        };
    }, [savedDecks]);

    const MORE_VALUE = '__more_decks__';

    const handleSelectChange = (value: string) => {
        if (value === MORE_VALUE) {
            setShowAllDecks(true);
            return;
        }
        setFavouriteDeck(value);
    };

    const handleSelectFromDialog = (deckId: string) => {
        setFavouriteDeck(deckId);
        setShowAllDecks(false);
    };

    return (
        <div className={cn('w-full mb-4', className)}>
            <Select
                value={favouriteDeck || undefined}
                onValueChange={handleSelectChange}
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
                        <>
                            {primaryDecks.map((deck) => (
                                <SelectItem key={deck.deckID} value={deck.deckID}>
                                    <DeckOptionContent deck={deck} />
                                </SelectItem>
                            ))}
                            {remainingDecks.length > 0 && (
                                <SelectItem value={MORE_VALUE}>
                                    <span className="flex w-full items-center justify-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        View more decks...
                                    </span>
                                </SelectItem>
                            )}
                        </>
                    )}
                </SelectContent>
            </Select>
            <AppDialog
                open={showAllDecks}
                onOpenChange={setShowAllDecks}
                title="Choose a deck"
                description="Select from your full list of decks, including built-in options."
            >
                <div className="space-y-4">
                    {builtInDecks.length > 0 && (
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                Built-in decks
                            </h3>
                            <div className="space-y-1">
                                {builtInDecks.map((deck) => (
                                    <button
                                        key={deck.deckID}
                                        type="button"
                                        className={cn(
                                            'flex w-full items-center justify-between rounded-md border border-border bg-black/40 px-3 py-2 text-left text-sm hover:bg-black/60',
                                            favouriteDeck === deck.deckID &&
                                                'border-primary/60 bg-primary/10'
                                        )}
                                        onClick={() => handleSelectFromDialog(deck.deckID)}
                                    >
                                        <DeckOptionContent deck={deck} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {customDecks.length > 0 && (
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                Your decks
                            </h3>
                            <div className="space-y-1">
                                {customDecks.map((deck) => (
                                    <button
                                        key={deck.deckID}
                                        type="button"
                                        className={cn(
                                            'flex w-full items-center justify-between rounded-md border border-border bg-black/40 px-3 py-2 text-left text-sm hover:bg-black/60',
                                            favouriteDeck === deck.deckID &&
                                                'border-primary/60 bg-primary/10'
                                        )}
                                        onClick={() => handleSelectFromDialog(deck.deckID)}
                                    >
                                        <DeckOptionContent deck={deck} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </AppDialog>
        </div>
    );
};

export default FavoriteDeckSelector;
