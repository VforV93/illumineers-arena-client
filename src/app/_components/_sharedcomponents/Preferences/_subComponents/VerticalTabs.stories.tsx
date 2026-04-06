import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { MockGameProvider } from '@/app/_storybook/mock-game-provider';
import VerticalTabs from './VerticalTabs';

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

const meta: Meta<typeof VerticalTabs> = {
    title: 'SharedComponents/Preferences/VerticalTabs',
    component: VerticalTabs,
    parameters: { layout: 'centered' },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof VerticalTabs>;

export const Default: Story = {
    args: {
        tabs: [
            'general',
            'soundOptions',
            'cardBacks',
            'gameOptions',
            'blockList',
            'keyboardShortcuts',
            'logout',
        ],
        variant: 'gameBoard',
    },
    render: (args) => (
        <div className="h-[500px] w-[800px] border border-border rounded-lg p-4">
            <VerticalTabs {...args} />
        </div>
    ),
};

export const HomePageTabs: Story = {
    args: {
        tabs: ['general', 'soundOptions', 'cardBacks', 'logout'],
        variant: 'homePage',
    },
    render: (args) => (
        <div className="h-[500px] w-[700px] border border-border rounded-lg p-4">
            <VerticalTabs {...args} />
        </div>
    ),
};
