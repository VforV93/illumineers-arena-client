import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import FoundGame from './FoundGame';
import type { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { Role } from '@/app/_utils/roleUtils';

const noop = () => {};

const mockLobbyUsers: ILobbyUserProps[] = [
    {
        id: 'player-1',
        username: 'Player One',
        ready: false,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: 'http://localhost:3000/lorcana/avatar/common/115_tfc/avatar.webp',
        role: Role.Legendary,
    },
    {
        id: 'player-2',
        username: 'Player Two',
        ready: false,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: 'http://localhost:3000/lorcana/avatar/common/190_tfc/avatar.webp',
        role: Role.Common,
    },
];

const mockGameValue = {
    gameState: null,
    lobbyState: {
        users: mockLobbyUsers,
        gameFormat: 'core',
        lobbyOwnerId: 'player-1',
        connectionLink: 'https://example.com/lobby/abc',
        gameChat: { messages: [] },
        matchingCountdownText: 'Starting game in 5...',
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
    createNewSocket: async () => undefined,
};

const withProviders = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <div className="h-screen w-full bg-stone-900 p-4 flex items-center justify-center">
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof FoundGame> = {
    title: 'QuickGame/FoundGame',
    component: FoundGame,
    decorators: [withProviders],
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof FoundGame>;

export const Default: Story = {};

export const Countdown: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        ...(mockGameValue as any).lobbyState,
                        matchingCountdownText: 'Starting game in 3...',
                    },
                } as any}
            >
                <div className="h-screen w-full bg-stone-900 p-4 flex items-center justify-center">
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
};

export const NoOpponent: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        ...(mockGameValue as any).lobbyState,
                        users: [mockLobbyUsers[0]], // Only one player
                    },
                } as any}
            >
                <div className="h-screen w-full bg-stone-900 p-4 flex items-center justify-center">
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
};
