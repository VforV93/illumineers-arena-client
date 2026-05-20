import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import FavoriteDeckSelector from './FavoriteDeckSelector';
import { StoredDeck } from '../Cards/CardTypes';
import { DeckSource } from '@/app/_hooks/data/cards';
import { LorcanaGameFormat } from '@/app/_constants/constants';

const mockDecks: StoredDeck[] = [
    {
        deckID: 'deck-1',
        name: 'Amber Steel Control',
        favourite: true,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['amber', 'steel'],
        gameFormats: [LorcanaGameFormat.Core],
    },
    {
        deckID: 'deck-2',
        name: 'Ruby Emerald Aggro',
        favourite: false,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['ruby', 'emerald'],
        gameFormats: [LorcanaGameFormat.Core],
    },
];

const meta: Meta<typeof FavoriteDeckSelector> = {
    title: 'SharedComponents/FavoriteDeckSelector',
    component: FavoriteDeckSelector,
};

export default meta;

type Story = StoryObj<typeof FavoriteDeckSelector>;

export const WithDecks: Story = {
    render: function WithDecksRenderer() {
        const [favouriteDeck, setFavouriteDeck] = useState('deck-1');
        return (
            <div className="w-full max-w-md p-4">
                <FavoriteDeckSelector
                    savedDecks={mockDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
                <p className="mt-2 text-sm text-muted-foreground">
                    Selected: {favouriteDeck || 'none'}
                </p>
            </div>
        );
    },
};

export const BotVariant: Story = {
    render: function BotVariantRenderer() {
        const [favouriteDeck, setFavouriteDeck] = useState('deck-2');
        return (
            <div className="w-full max-w-md space-y-2 p-4">
                <FavoriteDeckSelector
                    savedDecks={mockDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                    label={"Morph's deck"}
                    placeholder="Select a deck"
                    variant="bot"
                    description="Use any saved deck."
                />
            </div>
        );
    },
};

export const Empty: Story = {
    args: {
        savedDecks: [],
        favouriteDeck: '',
        setFavouriteDeck: () => {},
    },
    render: (args) => (
        <div className="w-full max-w-md p-4">
            <FavoriteDeckSelector {...args} />
        </div>
    ),
};
