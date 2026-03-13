import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import DeckDetails from './page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
    },
});

const withProviders = (Story: React.ComponentType) => (
    <QueryClientProvider client={queryClient}>
        <div className="h-screen w-full bg-stone-900 p-4">
            <Story />
        </div>
    </QueryClientProvider>
);

const meta: Meta<typeof DeckDetails> = {
    title: 'Pages/DeckPage/Detail',
    component: DeckDetails,
    decorators: [withProviders],
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof DeckDetails>;

export const Default: Story = {};
