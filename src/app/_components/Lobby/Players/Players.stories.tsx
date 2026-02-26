import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import Players from './Players';
import type { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';

const noop = () => {};
const mockLobbyUsers: ILobbyUserProps[] = [
    {
        id: 'player-1',
        username: 'Player One',
        ready: true,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: 'common/1',
        role: 'common',
    },
    {
        id: 'player-2',
        username: 'Player Two',
        ready: false,
        deck: { leader: [], base: [], deckCards: [], sideboard: [] },
        avatar: 'common/2',
        role: 'common',
    },
];

const mockGameValue = {
    gameState: null,
    lobbyState: { users: mockLobbyUsers, gameFormat: 'constructed' },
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
        <div className="h-[320px] w-full max-w-sm bg-stone-900 p-4">
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof Players> = {
    title: 'Lobby/Players',
    component: Players,
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof Players>;

export const LobbyView: Story = {
    args: { isLobbyView: true },
};

export const GameView: Story = {
    args: { isLobbyView: false },
};

export const WaitingForOpponent: Story = {
    args: { isLobbyView: true },
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        users: [mockLobbyUsers[0]],
                        gameFormat: 'constructed',
                    },
                } as any}
            >
                <div className="h-[320px] w-full max-w-sm bg-stone-900 p-4">
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
};
