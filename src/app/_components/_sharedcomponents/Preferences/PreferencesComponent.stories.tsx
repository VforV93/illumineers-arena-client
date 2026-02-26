import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { MockGameProvider } from '@/app/_storybook/mock-game-provider';
import PreferencesComponent from './PreferencesComponent';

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

const meta: Meta<typeof PreferencesComponent> = {
    title: 'SharedComponents/PreferencesComponent',
    component: PreferencesComponent,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof PreferencesComponent>;

export const HomePageVariant: Story = {
    args: {
        isPreferenceOpen: true,
        sidebarOpen: false,
        tabs: ['general', 'soundOptions', 'cardBacks', 'gameOptions', 'blockList', 'keyboardShortcuts', 'logout'],
        variant: 'homePage',
        title: 'Preferences',
        subtitle: 'Manage your account and game settings',
    },
};

export const GameBoardVariant: Story = {
    args: {
        isPreferenceOpen: true,
        sidebarOpen: true,
        tabs: ['currentGame', 'general', 'soundOptions', 'cardBacks', 'gameOptions', 'blockList', 'keyboardShortcuts', 'logout'],
        variant: 'gameBoard',
        preferenceToggle: () => {},
    },
};

export const Closed: Story = {
    args: {
        isPreferenceOpen: false,
        sidebarOpen: false,
        tabs: ['general'],
        variant: 'homePage',
    },
};
