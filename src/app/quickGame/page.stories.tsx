import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import QuickGame from './page';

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
    createNewSocket: () => undefined,
};

const withProviders = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <Story />
    </GameContext.Provider>
);

const meta: Meta<typeof QuickGame> = {
    title: 'Pages/QuickGame',
    component: QuickGame,
    decorators: [withProviders],
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;

type Story = StoryObj<typeof QuickGame>;

export const Searching: Story = {};

export const FoundMatch: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        users: [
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
                        ],
                        gameFormat: 'constructed',
                        lobbyOwnerId: 'player-1',
                        connectionLink: 'https://example.com/lobby/abc',
                        gameChat: { messages: [] },
                        matchingCountdownText: 'Starting game in 5...',
                    },
                } as any}
            >
                <Story />
            </GameContext.Provider>
        ),
    ],
};
