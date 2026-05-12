import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import { PopupContext } from '@/app/_contexts/Popup.context';
import { PilePopupModal } from './PilePopup';
import { DEFAULT_CARDBACK_STORAGE_KEY } from '@/app/_constants/defaultCardback';
import { PilePopup as PilePopupType, PopupSource } from '../Popup.types';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const mockCards: ICardData[] = [
    { uuid: 'card-1', selectable: false, name: 'Card One', cost: 2, setId: { set: 'lorcana', number: '1' }, type: 'character', inkColors: ['amber'], ownerId: 'player-1', controllerId: 'player-1' },
    { uuid: 'card-2', selectable: false, name: 'Card Two', cost: 3, setId: { set: 'lorcana', number: '2' }, type: 'character', inkColors: ['amber'], ownerId: 'player-1', controllerId: 'player-1' },
];

const mockPileData: PilePopupType = {
    type: 'pile',
    uuid: 'pile-story-uuid',
    title: 'Discard Pile',
    subtitle: 'Choose a card to play.',
    cardback: DEFAULT_CARDBACK_STORAGE_KEY,
    cards: mockCards,
    source: PopupSource.PromptState,
    buttons: [
        { text: 'Confirm', uuid: 'btn-1', command: 'confirm', arg: '' },
        { text: 'Cancel', uuid: 'btn-2', command: 'cancel', arg: '' },
    ],
};

const noop = () => {};
const mockGameValue = {
    gameState: null,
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

const mockPopupValue = {
    popups: [],
    minimizedPopups: {} as Record<string, true>,
    setPopupMinimized: noop,
    openPopup: noop,
    togglePopup: noop,
    closePopup: noop,
    focusPopup: noop,
    clearPopups: noop,
    prunePromptStatePopups: noop,
};

const withMockProviders = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameValue as any}>
        <PopupContext.Provider value={mockPopupValue as any}>
            <div className="min-w-[320px] max-w-md rounded-lg border bg-card p-4 text-card-foreground shadow">
                <Story />
            </div>
        </PopupContext.Provider>
    </GameContext.Provider>
);

const meta: Meta<typeof PilePopupModal> = {
    title: 'SharedComponents/Popup/PilePopup',
    component: PilePopupModal,
    decorators: [withMockProviders],
};

export default meta;

type Story = StoryObj<typeof PilePopupModal>;

export const WithCards: Story = {
    args: {
        data: mockPileData,
    },
};

export const EmptyPile: Story = {
    args: {
        data: {
            ...mockPileData,
            cards: [],
            buttons: null,
        },
    },
};

export const WithPlayableButtons: Story = {
    args: {
        data: {
            ...mockPileData,
            buttons: [
                { text: 'Play', uuid: 'play-1', command: 'play', arg: 'card-1', selected: true },
                { text: 'Close', uuid: 'close-1', command: 'close', arg: '' },
            ],
        },
    },
};
