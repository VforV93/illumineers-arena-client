import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import SetUp from './SetUp';
import type { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';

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
        lobbyOwnerId: 'player-1',
        connectionLink: 'https://example.com/lobby/abc',
        gameChat: { messages: [] },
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

const withProviders = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <div className="h-[480px] w-full max-w-md bg-stone-900 p-4">
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof SetUp> = {
    title: 'Lobby/SetUp',
    component: SetUp,
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof SetUp>;

export const Default: Story = {};
export const WithChatMessages: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        ...(mockGameValue as any).lobbyState,
                        gameChat: {
                            messages: [
                                { id: '1', sender: 'Player One', message: 'Ready when you are!', timestamp: Date.now() },
                                { id: '2', sender: 'Player Two', message: 'Loading deck...', timestamp: Date.now() },
                            ],
                        },
                    },
                } as any}
            >
                <div className="h-[480px] w-full max-w-md bg-stone-900 p-4">
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
};
