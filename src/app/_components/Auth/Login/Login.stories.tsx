import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { UserProvider } from '@/app/_contexts/User.context';
import Login from './Login';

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

const meta: Meta<typeof Login> = {
    title: 'Auth/Login',
    component: Login,
    parameters: {
        layout: 'centered',
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof Login>;

export const Default: Story = {
    render: () => (
        <div className="min-w-[320px]">
            <Login />
        </div>
    ),
};
