import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import MorphMatchupPanel from '@/app/_components/_sharedcomponents/BotGameForm/MorphMatchupPanel';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { DeckSource } from '@/app/_hooks/data/cards';
import { LorcanaGameFormat } from '@/app/_constants/constants';
import { UserProvider } from '@/app/_contexts/User.context';

const mockDecks: StoredDeck[] = [
    {
        deckID: 'deck-amber-steel',
        name: 'Amber Steel Control',
        favourite: true,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['amber', 'steel'],
        gameFormats: [LorcanaGameFormat.Core],
    },
    {
        deckID: 'deck-ruby-emerald',
        name: 'Ruby Emerald Aggro',
        favourite: false,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['ruby', 'emerald'],
        gameFormats: [LorcanaGameFormat.Core],
    },
];

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const meta: Meta<typeof MorphMatchupPanel> = {
    title: 'SharedComponents/BotGameForm/MorphMatchupPanel',
    component: MorphMatchupPanel,
    decorators: [
        (Story) => (
            <SessionProvider>
                <QueryClientProvider client={queryClient}>
                    <UserProvider>
                        <Story />
                    </UserProvider>
                </QueryClientProvider>
            </SessionProvider>
        ),
    ],
};

export default meta;

type Story = StoryObj<typeof MorphMatchupPanel>;

/** Player & bot decks unselected — summary hidden. */
export const NeitherDeckSelected: Story = {
    render: function Renderer() {
        const [you, setYou] = useState('');
        const [bot, setBot] = useState('');
        return (
            <div className="mx-auto max-w-3xl p-4">
                <MorphMatchupPanel
                    savedDecks={mockDecks}
                    favouriteDeck={you}
                    setFavouriteDeck={setYou}
                    botFavouriteDeck={bot}
                    setBotFavouriteDeck={setBot}
                />
            </div>
        );
    },
};

/** Bot deck unset — footer summary incomplete. */
export const PlayerDeckOnly: Story = {
    render: function Renderer() {
        const [you, setYou] = useState('deck-amber-steel');
        const [bot, setBot] = useState('');
        return (
            <div className="mx-auto max-w-3xl p-4">
                <MorphMatchupPanel
                    savedDecks={mockDecks}
                    favouriteDeck={you}
                    setFavouriteDeck={setYou}
                    botFavouriteDeck={bot}
                    setBotFavouriteDeck={setBot}
                />
            </div>
        );
    },
};

/** Footer shows both decks and overlapping ink icons. */
export const BothDeckSelected: Story = {
    render: function Renderer() {
        const [you, setYou] = useState('deck-amber-steel');
        const [bot, setBot] = useState('deck-ruby-emerald');
        return (
            <div className="mx-auto max-w-3xl p-4">
                <MorphMatchupPanel
                    savedDecks={mockDecks}
                    favouriteDeck={you}
                    setFavouriteDeck={setYou}
                    botFavouriteDeck={bot}
                    setBotFavouriteDeck={setBot}
                />
            </div>
        );
    },
};

/** Narrow viewport stacks You / VS / Morph. */
export const MobileViewport: Story = {
    ...BothDeckSelected,
    parameters: {
        viewport: { defaultViewport: 'mobile1' },
    },
};
