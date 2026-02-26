import React, { useState } from 'react';
import { Card, CardContent } from '@/app/_components/ui/card';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import SetUpCard from '@/app/_components/Lobby/_subcomponents/SetUpCard/SetUpCard';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter } from 'next/navigation';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { TITLE } from '@/app/_utils/commonStrings';
import Bo3ScoreCard from '@/app/_components/Lobby/_subcomponents/Bo3ScoreCard/Bo3ScoreCard';
import LobbyConcededPopup from '@/app/_components/Lobby/_subcomponents/LobbyConcededPopup/LobbyConcededPopup';
import { GamesToWinMode, MatchType } from '@/app/_constants/constants';

const SetUp: React.FC = () => {
    const router = useRouter();
    const { lobbyState, sendLobbyMessage, connectedPlayer, sendMessage } = useGame();

    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const [chatMessage, setChatMessage] = useState('');

    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const setEndResult = winHistory?.setEndResult;

    const handleChatSubmit = () => {
        if (chatMessage.trim()) {
            sendLobbyMessage(['sendChatMessage', chatMessage]);
            setChatMessage('');
        }
    };

    const handleExit = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    return (
        <>
            {isBo3Mode && setEndResult && (
                <LobbyConcededPopup gameType={lobbyState?.gameType || MatchType.Custom} />
            )}
            <div className="flex h-full w-full flex-col">
                <h1 className="mb-1 self-start text-[2.5rem] font-semibold text-white">
                    {TITLE}
                </h1>
                {isBo3Mode && (
                    <div className="mb-4">
                        <Bo3ScoreCard
                            readyStatus={connectedUser ? connectedUser.ready : false}
                            owner={lobbyState ? lobbyState.lobbyOwnerId === connectedPlayer : false}
                            showReadyButtons={false}
                        />
                    </div>
                )}
                <SetUpCard
                    owner={lobbyState ? lobbyState.lobbyOwnerId === connectedPlayer : false}
                    readyStatus={connectedUser ? connectedUser.ready : false}
                />
                <Card className="mt-8 flex flex-1 flex-col overflow-auto rounded-[1.1em] border-0 bg-black/50 p-7 backdrop-blur-[30px]">
                    <CardContent className="flex flex-1 flex-col p-0">
                        <Chat
                            chatHistory={lobbyState ? lobbyState.gameChat?.messages : []}
                            chatMessage={chatMessage}
                            setChatMessage={setChatMessage}
                            handleChatSubmit={handleChatSubmit}
                        />
                        <hr className="my-1 border-white/80" />
                        <button
                            type="button"
                            onClick={handleExit}
                            className="flex w-full cursor-pointer items-center justify-between p-5 transition-opacity hover:opacity-80"
                        >
                            <span className="text-xl font-medium text-foreground">Exit Game Lobby</span>
                            <span className="text-xl font-medium text-foreground">&lt;</span>
                        </button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

export default SetUp;
