import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import CardBacksTab from './CardBacksTab';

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

const meta: Meta<typeof CardBacksTab> = {
    title: 'SharedComponents/Preferences/CardBacksTab',
    component: CardBacksTab,
    parameters: { layout: 'centered' },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof CardBacksTab>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-2xl">
            <CardBacksTab />
        </div>
    ),
};
