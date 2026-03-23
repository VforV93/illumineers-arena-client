import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { GameContext } from '@/app/_contexts/Game.context';
import { DECK_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import SetUpCard from './SetUpCard';
import type { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { Session } from 'next-auth';

const noop = () => {};
const mockLobbyUsers: ILobbyUserProps[] = [
    {
        id: 'player-1',
        username: 'Player One',
        ready: false,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: '',
        role: 'common',
    },
    {
        id: 'player-2',
        username: 'Player Two',
        ready: false,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: '',
        role: 'common',
    },
];

const mockGameValue = {
    gameState: null,
    lobbyState: {
        users: mockLobbyUsers,
        gameFormat: 'constructed',
    },
    bugReportState: null,
    sendMessage: noop,
    sendGameMessage: noop,
    getOpponent: (p: string) => (p === 'player-1' ? 'player-2' : 'player-1'),
    connectedPlayer: 'player-1',
    sendLobbyMessage: noop,
    resetStates: noop,
    getConnectedPlayerPrompt: () => null,
    updateDistributionPrompt: noop,
    distributionPromptData: null,
    isSpectator: false,
    lastQueueHeartbeat: Date.now(),
    createNewSocket: () => undefined,
};

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});
queryClient.setQueryData(DECK_QUERY_KEYS.LISTS(undefined), [
    { deckID: 'deck-1', name: 'Test Deck', favourite: true, isBuiltInDeck: false, source: 'dreamborn', deckJSON: [], ink_colors: ['amber'] },
]);

const mockSession = {
    user: { name: 'Storybook User', email: 'storybook@example.com', userId: 'storybook-user-id' },
    expires: '9999-12-31',
};

const withProviders = (Story: React.ComponentType) => (
    <SessionProvider session={mockSession as Session}>
        <QueryClientProvider client={queryClient}>
            <GameContext.Provider value={mockGameValue as any}>
                <div className="w-full max-w-lg p-4">
                    <Story />
                </div>
            </GameContext.Provider>
        </QueryClientProvider>
    </SessionProvider>
);

const meta: Meta<typeof SetUpCard> = {
    title: 'Lobby/SetUpCard',
    component: SetUpCard,
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof SetUpCard>;

export const AsOwner: Story = {
    args: {
        readyStatus: false,
        owner: true,
    },
};

export const AsGuest: Story = {
    args: {
        readyStatus: false,
        owner: false,
    },
};

export const Ready: Story = {
    args: {
        readyStatus: true,
        owner: true,
    },
};
