import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import CreateGameForm from './CreateGameForm';
import { StoredDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { DeckSource } from '@/app/_hooks/data/cards';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <SessionProvider>
        <QueryClientProvider client={queryClient}>
            <Story />
        </QueryClientProvider>
    </SessionProvider>
);

const mockDecks: StoredDeck[] = [
    {
        deckID: 'deck-1',
        name: 'Ruby Emerald',
        favourite: true,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['ruby', 'emerald'],
    },
];

const meta: Meta<typeof CreateGameForm> = {
    title: 'SharedComponents/CreateGameForm',
    component: CreateGameForm,
    parameters: {
        layout: 'centered',
        nextjs: {
            appDirectory: true,
            navigation: {
                pathname: '/creategame',
            },
        },
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof CreateGameForm>;

export const Default: Story = {
    args: {
        savedDecks: mockDecks,
    },
    render: (args) => (
        <div className="w-full max-w-md p-4">
            <CreateGameForm {...args} />
        </div>
    ),
};

export const EmptyDecks: Story = {
    args: {
        savedDecks: [],
    },
    render: (args) => (
        <div className="w-full max-w-md p-4">
            <CreateGameForm {...args} />
        </div>
    ),
};
