import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import { DefaultPopupModal } from './DefaultPopup';
import { DefaultPopup as DefaultPopupType, PopupSource } from '../Popup.types';

const mockDefaultData: DefaultPopupType = {
    type: 'default',
    uuid: 'default-story-uuid',
    title: 'Confirm action',
    description: 'Do you want to proceed with this action?',
    buttons: [
        { text: 'Yes', uuid: 'yes-1', command: 'confirm', arg: '' },
        { text: 'No', uuid: 'no-1', command: 'cancel', arg: '' },
    ],
    source: PopupSource.User,
};

const noop = () => {};
const mockGameValue = {
    gameState: { players: { 'player-1': { promptState: { promptType: null } } } },
    lobbyState: null,
    bugReportState: null,
    sendMessage: noop,
    sendGameMessage: noop,
    getOpponent: (p: string) => p,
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

const withMockGame = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <div className="min-w-[320px] max-w-md rounded-lg border bg-card p-4 text-card-foreground shadow">
            <Story />
        </div>
    </GameContext.Provider>
);

const meta: Meta<typeof DefaultPopupModal> = {
    title: 'SharedComponents/Popup/DefaultPopup',
    component: DefaultPopupModal,
    decorators: [withMockGame],
};

export default meta;

type Story = StoryObj<typeof DefaultPopupModal>;

export const Default: Story = {
    args: {
        data: mockDefaultData,
    },
};

export const SingleButton: Story = {
    args: {
        data: {
            ...mockDefaultData,
            title: 'Notice',
            description: 'Something happened.',
            buttons: [{ text: 'OK', uuid: 'ok-1', command: 'close', arg: '' }],
        },
    },
};

export const ThreeButtons: Story = {
    args: {
        data: {
            ...mockDefaultData,
            title: 'Choose option',
            buttons: [
                { text: 'Option A', uuid: 'a', command: 'choose', arg: 'a' },
                { text: 'Option B', uuid: 'b', command: 'choose', arg: 'b', selected: true },
                { text: 'Cancel', uuid: 'c', command: 'cancel', arg: '' },
            ],
        },
    },
};
