import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import GeneralTab from './GeneralTab';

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

const meta: Meta<typeof GeneralTab> = {
    title: 'SharedComponents/Preferences/GeneralTab',
    component: GeneralTab,
    parameters: { layout: 'centered' },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof GeneralTab>;

export const Default: Story = {
    render: () => (
        <div className="w-full max-w-xl">
            <GeneralTab />
        </div>
    ),
};
