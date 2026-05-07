import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GameContext } from '@/app/_contexts/Game.context';
import { PopupContext } from '@/app/_contexts/Popup.context';
import { OrderCardsPopupModal } from './OrderCardsPopup';
import { OrderCardsPopup as OrderCardsPopupType, PopupSource } from '../Popup.types';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const mockCards: ICardData[] = [
    {
        uuid: 'card-1',
        selectable: false,
        name: 'Elsa - Snow Queen',
        setId: { set: '01', number: '43' },
        type: 'Character',
        inkColors: ['sapphire'],
        ownerId: 'player-1',
        controllerId: 'player-1',
    },
    {
        uuid: 'card-2',
        selectable: false,
        name: 'Mickey Mouse - True Friend',
        setId: { set: '01', number: '33' },
        type: 'Character',
        inkColors: ['amber'],
        ownerId: 'player-1',
        controllerId: 'player-1',
    },
    {
        uuid: 'card-3',
        selectable: false,
        name: 'Simba - Future King',
        setId: { set: '01', number: '36' },
        type: 'Character',
        inkColors: ['ruby'],
        ownerId: 'player-1',
        controllerId: 'player-1',
    },
    {
        uuid: 'card-4',
        selectable: false,
        name: 'Moana - Of Motunui',
        setId: { set: '04', number: '12' },
        type: 'Character',
        inkColors: ['emerald'],
        ownerId: 'player-1',
        controllerId: 'player-1',
    },
];

const mockOrderData: OrderCardsPopupType = {
    type: 'orderCards',
    uuid: 'order-cards-story-uuid',
    title: 'Order Remaining Cards',
    description: 'Drag the cards to set the order they will be placed on the bottom of your deck.',
    cards: mockCards,
    source: PopupSource.PromptState,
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
    <DndProvider backend={HTML5Backend}>
        <GameContext.Provider value={mockGameValue as any}>
            <PopupContext.Provider value={mockPopupValue as any}>
                <div className="min-w-[320px] max-w-3xl rounded-lg border bg-card p-4 text-card-foreground shadow">
                    <Story />
                </div>
            </PopupContext.Provider>
        </GameContext.Provider>
    </DndProvider>
);

const meta: Meta<typeof OrderCardsPopupModal> = {
    title: 'SharedComponents/Popup/OrderCardsPopup',
    component: OrderCardsPopupModal,
    decorators: [withMockProviders],
};

export default meta;

type Story = StoryObj<typeof OrderCardsPopupModal>;

export const FourCards: Story = {
    args: {
        data: mockOrderData,
    },
};

export const TwoCards: Story = {
    args: {
        data: {
            ...mockOrderData,
            cards: mockCards.slice(0, 2),
            description: undefined,
        },
    },
};

export const NoDescription: Story = {
    args: {
        data: {
            ...mockOrderData,
            description: undefined,
        },
    },
};
