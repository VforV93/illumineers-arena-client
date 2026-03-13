import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import Lobby from './page';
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
        <div className="h-[100dvh] w-full max-w-6xl">
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof Lobby> = {
    title: 'Pages/Lobby',
    component: Lobby,
    decorators: [withProviders],
    parameters: {
        nextjs: {
            navigation: { pathname: '/lobby' },
        },
    },
};

export default meta;

type Story = StoryObj<typeof Lobby>;

export const Default: Story = {};
