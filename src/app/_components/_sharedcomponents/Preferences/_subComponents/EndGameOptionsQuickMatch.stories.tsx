import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { MockGameProvider } from '@/app/_storybook/mock-game-provider';
import EndGameOptionsQuickMatch from './EndGameOptionsQuickMatch';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <SessionProvider>
        <QueryClientProvider client={queryClient}>
            <MockGameProvider>
                <Story />
            </MockGameProvider>
        </QueryClientProvider>
    </SessionProvider>
);

const meta: Meta<typeof EndGameOptionsQuickMatch> = {
    title: 'SharedComponents/Preferences/EndGameOptionsQuickMatch',
    component: EndGameOptionsQuickMatch,
    parameters: { layout: 'centered' },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof EndGameOptionsQuickMatch>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-xl">
            <EndGameOptionsQuickMatch />
        </div>
    ),
};
