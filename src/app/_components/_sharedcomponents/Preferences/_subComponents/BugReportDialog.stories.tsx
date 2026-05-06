import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import BugReportDialog from './BugReportDialog';

const noop = () => {};
const mockGameValue = {
    gameState: null,
    lobbyState: { users: [{ id: 'user-1', username: 'Player' }] },
    bugReportState: null,
    sendMessage: noop,
    sendGameMessage: noop,
    getOpponent: (p: string) => p,
    connectedPlayer: 'user-1',
    sendLobbyMessage: noop,
    resetStates: noop,
    getConnectedPlayerPrompt: () => null,
    updateDistributionPrompt: noop,
    distributionPromptData: null,
    isSpectator: false,
    lastQueueHeartbeat: Date.now(),
    createNewSocket: async () => undefined,
};

const withMockGame = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <Story />
    </GameContext.Provider>
);

const meta: Meta<typeof BugReportDialog> = {
    title: 'SharedComponents/Preferences/BugReportDialog',
    component: BugReportDialog,
    decorators: [withMockGame],
};

export default meta;

type Story = StoryObj<typeof BugReportDialog>;

export const Closed: Story = {
    args: {
        open: false,
        onClose: () => {},
    },
};

export const Open: Story = {
    args: {
        open: true,
        onClose: () => {},
    },
};
