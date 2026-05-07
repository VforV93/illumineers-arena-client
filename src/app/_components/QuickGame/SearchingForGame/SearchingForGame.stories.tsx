import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import SearchingForGame from './SearchingForGame';

const noop = () => {};

const mockGameValue = {
    gameState: null,
    lobbyState: null,
    bugReportState: null,
    sendMessage: noop,
    sendGameMessage: noop,
    getOpponent: () => null,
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

const meta: Meta<typeof SearchingForGame> = {
    title: 'QuickGame/SearchingForGame',
    component: SearchingForGame,
    decorators: [withProviders],
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof SearchingForGame>;

export const Default: Story = {
    args: {
        leaveQueue: () => console.log('Leave queue clicked'),
    },
};

export const Reconnecting: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lastQueueHeartbeat: Date.now() - 6000, // 6 seconds ago (will trigger reconnection)
                } as any}
            >
                <div className="h-screen w-full bg-stone-900 p-4 flex items-center justify-center">
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
    args: {
        leaveQueue: () => console.log('Leave queue clicked'),
    },
};
