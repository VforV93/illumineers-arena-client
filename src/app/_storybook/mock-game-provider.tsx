import React, { ReactNode } from 'react';
import { GameContext } from '@/app/_contexts/Game.context';

const mockGameState = {
    players: {
        'story-player-1': { name: 'Story Player' },
    },
};

const mockLobbyState = {
    users: [],
    rematchRequest: null,
    gameType: null,
};

export const MockGameProvider = ({ children }: { children: ReactNode }) => (
    <GameContext.Provider
        value={{
            gameState: mockGameState,
            lobbyState: mockLobbyState,
            bugReportState: null,
            sendMessage: () => {},
            sendGameMessage: () => {},
            getOpponent: () => '',
            connectedPlayer: 'story-player-1',
            sendLobbyMessage: () => {},
            resetStates: () => {},
            getConnectedPlayerPrompt: () => null,
            updateDistributionPrompt: () => {},
            distributionPromptData: null,
            isSpectator: false,
            lastQueueHeartbeat: Date.now(),
            createNewSocket: async () => undefined,
            freeChatRequestPending: false,
            setFreeChatRequestPending: () => {},
            freeChatRequestSent: false,
            setFreeChatRequestSent: () => {},
            freeChatEnabled: false,
            rankingUpdate: null,
            connectionStatus: 'connected',
            latencyMs: null,
            undoEnabled: false,
            snapshotData: null,
        }}
    >
        {children}
    </GameContext.Provider>
);
