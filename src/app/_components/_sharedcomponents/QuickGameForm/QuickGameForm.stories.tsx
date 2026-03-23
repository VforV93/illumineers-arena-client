import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import QuickGameForm from './QuickGameForm';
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
        name: 'Amber Steel',
        favourite: true,
        isBuiltInDeck: false,
        source: DeckSource.Lorcana,
        deckJSON: [],
        ink_colors: ['amber', 'steel'],
    },
];

const meta: Meta<typeof QuickGameForm> = {
    title: 'SharedComponents/QuickGameForm',
    component: QuickGameForm,
    parameters: {
        layout: 'centered',
        nextjs: {
            appDirectory: true,
            navigation: { pathname: '/quickGame' },
        },
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof QuickGameForm>;

export const Default: Story = {
    args: {
        savedDecks: mockDecks,
    },
    render: (args) => (
        <div className="w-full max-w-md p-4">
            <QuickGameForm {...args} />
        </div>
    ),
};

export const EmptyDecks: Story = {
    args: {
        savedDecks: [],
    },
    render: (args) => (
        <div className="w-full max-w-md p-4">
            <QuickGameForm {...args} />
        </div>
    ),
};
