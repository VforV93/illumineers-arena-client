import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { GameContext } from '@/app/_contexts/Game.context';
import Chat from './Chat';
import type { IChatEntry } from './ChatTypes';

const mockGameContext = {
    connectedPlayer: 'player-1',
    isSpectator: false,
    getOpponent: (player: string) => (player === 'player-1' ? 'player-2' : 'player-1'),
    gameState: null,
    lobbyState: null,
    bugReportState: null,
    sendMessage: () => {},
    sendGameMessage: () => {},
    sendLobbyMessage: () => {},
    resetStates: () => {},
    getConnectedPlayerPrompt: () => null,
    updateDistributionPrompt: () => {},
    distributionPromptData: null,
    lastQueueHeartbeat: 0,
    createNewSocket: async () => undefined,
};

const withGameContext = (Story: React.ComponentType) => (
    <GameContext.Provider value={mockGameContext as any}>
        <Story />
    </GameContext.Provider>
);

const meta: Meta<typeof Chat> = {
    title: 'SharedComponents/Chat',
    component: Chat,
    parameters: {
        layout: 'centered',
    },
    decorators: [withGameContext],
};

export default meta;

type Story = StoryObj<typeof Chat>;

const sampleHistory: IChatEntry[] = [
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-1', name: 'Player 1', label: '', uuid: '' },
            'Good luck!',
        ],
    },
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-2', name: 'Player 2', label: '', uuid: '' },
            'Thanks! Well played!',
        ],
    },
    {
        date: new Date().toISOString(),
        message: ['System: Game started.'],
    },
];

/** Messaggi di esempio per vedere tutti i colori e stili: Player 1/2, system, notification, warning, danger, readyStatus */
const allColorsExampleHistory: IChatEntry[] = [
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-1', name: 'Player 1', label: '', uuid: '' },
            'Good luck!',
        ],
    },
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-2', name: 'Player 2', label: '', uuid: '' },
            'Thanks! Well played!',
        ],
    },
    {
        date: new Date().toISOString(),
        message: ['Game started.'],
    },
    {
        date: new Date().toISOString(),
        message: {
            alert: { type: 'notification', message: ['Your turn.'] },
        },
    },
    {
        date: new Date().toISOString(),
        message: {
            alert: { type: 'warning', message: ['Low time remaining.'] },
        },
    },
    {
        date: new Date().toISOString(),
        message: {
            alert: { type: 'danger', message: ['Connection unstable. Reconnecting…'] },
        },
    },
    {
        date: new Date().toISOString(),
        message: {
            alert: { type: 'readyStatus', message: ['Both players ready.'] },
        },
    },
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-1', name: 'Player 1', label: '', uuid: '' },
            'Nice move!',
        ],
    },
    {
        date: new Date().toISOString(),
        message: [
            { type: 'playerChat', id: 'player-2', name: 'Player 2', label: '', uuid: '' },
            'That was close! Good game!',
        ],
    },
];

function ChatDemo() {
    const [chatMessage, setChatMessage] = useState('');
    const [history, setHistory] = useState<IChatEntry[]>(sampleHistory);

    const handleSubmit = () => {
        if (!chatMessage) return;
        setHistory((prev) => [
            ...prev,
            {
                date: new Date().toISOString(),
                message: [
                    { type: 'playerChat', id: 'player-1', name: 'Player 1', label: '', uuid: '' },
                    chatMessage,
                ],
            },
        ]);
        setChatMessage('');
    };

    return (
        <div className="w-[320px] h-[280px] flex flex-col rounded-lg border bg-card p-2">
            <Chat
                chatHistory={history}
                chatMessage={chatMessage}
                setChatMessage={setChatMessage}
                handleChatSubmit={handleSubmit}
            />
        </div>
    );
}

export const Interactive: Story = {
    render: () => <ChatDemo />,
};

export const Spectator: Story = {
    decorators: [
        (Story) => (
            <GameContext.Provider
                value={{
                    ...mockGameContext,
                    isSpectator: true,
                } as any}
            >
                <Story />
            </GameContext.Provider>
        ),
    ],
    args: {
        chatHistory: sampleHistory,
        chatMessage: '',
        setChatMessage: () => {},
        handleChatSubmit: () => {},
    },
};

export const WithHistory: Story = {
    args: {
        chatHistory: sampleHistory,
        chatMessage: 'Good game!',
        setChatMessage: () => {},
        handleChatSubmit: () => {},
    },
};

/** Tutti i colori e stili: Player 1 (blu), Player 2 (rosso), system (bianco), notification (cyan), warning (giallo), danger (rosso), readyStatus (verde). */
export const AllColorsAndStyles: Story = {
    args: {
        chatHistory: allColorsExampleHistory,
        chatMessage: '',
        setChatMessage: () => {},
        handleChatSubmit: () => {},
    },
    decorators: [
        (Story) => (
            <div className="w-[360px] h-[420px] flex flex-col rounded-lg border bg-card p-2">
                <Story />
            </div>
        ),
    ],
};
