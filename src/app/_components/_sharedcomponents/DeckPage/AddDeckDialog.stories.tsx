import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import AddDeckDialog from './AddDeckDialog';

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

const meta: Meta<typeof AddDeckDialog> = {
    title: 'SharedComponents/AddDeckDialog',
    component: AddDeckDialog,
    parameters: {
        layout: 'centered',
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof AddDeckDialog>;

export const Open: Story = {
    args: {
        open: true,
        onClose: () => {},
        onSuccess: () => {},
    },
};

export const Closed: Story = {
    args: {
        open: false,
        onClose: () => {},
        onSuccess: () => {},
    },
};
