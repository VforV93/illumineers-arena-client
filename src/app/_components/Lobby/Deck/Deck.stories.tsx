import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import Deck from './Deck';
import type { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';

const noop = () => {};
const mockDeckWithCards = {
    leader: [],
    base: [],
    deckCards: [],
    sideboard: [],
    deck: [
        { id: '1', name: 'Card One', type: 'character', cost: 2, count: 1 },
        { id: '2', name: 'Card Two', type: 'action', cost: 3, count: 2 },
    ],
};
const mockLobbyUsers: ILobbyUserProps[] = [
    {
        id: 'player-1',
        username: 'Player One',
        ready: false,
        deck: mockDeckWithCards as any,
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
    lobbyState: { users: mockLobbyUsers, gameFormat: 'core' },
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
        <div className="h-[400px] w-full max-w-2xl bg-stone-900 p-4">
            <h2 className="mb-2 text-2xl font-bold text-foreground">Your Deck</h2>
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof Deck> = {
    title: 'Lobby/Deck',
    component: Deck,
    decorators: [withProviders],
};

export default meta;

type Story = StoryObj<typeof Deck>;

export const WithDeck: Story = {};

export const EmptyDeck: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameValue,
                    lobbyState: {
                        users: [
                            { ...mockLobbyUsers[0], deck: { leader: [], base: [], deckCards: [], sideboard: [] } },
                            mockLobbyUsers[1],
                        ],
                        gameFormat: 'core',
                    },
                } as any}
            >
                <div className="h-[400px] w-full max-w-2xl bg-stone-900 p-4">
                    <h2 className="mb-2 text-2xl font-bold text-foreground">Your Deck</h2>
                    <Story />
                </div>
            </GameContext.Provider>
        ),
    ],
};
