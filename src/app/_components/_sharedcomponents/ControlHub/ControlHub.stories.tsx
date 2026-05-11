import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RUNTIME_SETTINGS_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { Role } from '@/app/_utils/roleUtils';
import type { IUser } from '@/app/_contexts/UserTypes';
import ControlHub from './ControlHub';

function createQueryClient(overrides?: {
    maintenanceAt?: string | null;
}) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
        },
    });
    queryClient.setQueryData(RUNTIME_SETTINGS_QUERY_KEYS.ALL, {
        maxOngoingGames: 2,
        maintenanceAt: overrides?.maintenanceAt ?? null,
    });
    return queryClient;
}

const withQueryClient = (maintenanceAt?: string | null) => (Story: React.ComponentType) => {
    const queryClient = createQueryClient({ maintenanceAt });
    return (
        <QueryClientProvider client={queryClient}>
            <Story />
        </QueryClientProvider>
    );
};

const meta: Meta<typeof ControlHub> = {
    title: 'SharedComponents/ControlHub',
    component: ControlHub,
    parameters: {
        layout: 'fullscreen',
    },
    args: {
        logout: () => console.log('logout'),
    },
    decorators: [withQueryClient()],
};

export default meta;

type Story = StoryObj<typeof ControlHub>;

const baseUser: IUser = {
    id: '1',
    username: 'PlayerOne',
    email: 'player@example.com',
    provider: 'discord',
    authenticated: true,
    preferences: { avatar: '' },
    role: Role.Common,
};

export const LoggedOut: Story = {
    args: {
        user: null,
    },
};

export const WithPathLobby: Story = {
    args: {
        user: { ...baseUser },
        path: '/lobby',
    },
};

export const WithPathDeckPage: Story = {
    args: {
        user: { ...baseUser },
        path: '/DeckPage',
    },
};

export const LoggedIn: Story = {
    args: {
        user: { ...baseUser },
    },
};

export const WithAvatar: Story = {
    args: {
        user: {
            ...baseUser,
            preferences: { avatar: '/lorcana/backgrounds/default.webp' },
        },
    },
};

export const SuperMod: Story = {
    args: {
        user: {
            ...baseUser,
            username: 'SuperMod',
            role: Role.SuperMod,
        },
    },
};

export const MaintenanceUpcoming: Story = {
    args: {
        user: { ...baseUser },
    },
    decorators: [
        withQueryClient(
            new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        ),
    ],
};

export const MaintenanceInProgress: Story = {
    args: {
        user: { ...baseUser },
    },
    decorators: [
        withQueryClient(new Date(Date.now() - 60 * 1000).toISOString()),
    ],
};
