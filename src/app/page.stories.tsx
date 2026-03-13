import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { withPageLayout } from '../../.storybook/decorators/withPageLayout';
import { UserProvider } from './_contexts/User.context';
import Home from './page';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const withProviders = (Story: React.ComponentType) => (
    <SessionProvider>
        <QueryClientProvider client={queryClient}>
            <UserProvider>
                <Story />
            </UserProvider>
        </QueryClientProvider>
    </SessionProvider>
);

const meta: Meta<typeof Home> = {
    title: 'Pages/Home',
    component: Home,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [withProviders, withPageLayout],
};

export default meta;

type Story = StoryObj<typeof Home>;

export const Default: Story = {
    render: () => <Home />,
};
