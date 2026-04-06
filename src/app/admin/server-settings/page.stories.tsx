import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import ServerSettingsPage from './page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
    },
});

const withProviders = (Story: React.ComponentType) => (
    <QueryClientProvider client={queryClient}>
        <Story />
    </QueryClientProvider>
);

const meta: Meta<typeof ServerSettingsPage> = {
    title: 'Pages/Admin/ServerSettings',
    component: ServerSettingsPage,
    decorators: [withProviders],
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof ServerSettingsPage>;

export const Default: Story = {};
