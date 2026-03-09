import React from 'react';
import SetUpCard from '@/app/_components/Lobby/_subcomponents/SetUpCard/SetUpCard';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter } from 'next/navigation';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import Bo3ScoreCard from '@/app/_components/Lobby/_subcomponents/Bo3ScoreCard/Bo3ScoreCard';
import LobbyConcededPopup from '@/app/_components/Lobby/_subcomponents/LobbyConcededPopup/LobbyConcededPopup';
import { GamesToWinMode, MatchType } from '@/app/_constants/constants';
import { ChevronLeft } from 'lucide-react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const SetUp: React.FC = () => {
    const router = useRouter();
    const { lobbyState, connectedPlayer, sendMessage } = useGame();

    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const setEndResult = winHistory?.setEndResult;

    const handleExit = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    return (
        <>
            {isBo3Mode && setEndResult && (
                <LobbyConcededPopup gameType={lobbyState?.gameType || MatchType.Custom} />
            )}
            <div className="flex h-full w-full min-h-0 flex-1 flex-col">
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
                <div className="mt-4 flex justify-end">
                    <AppButton
                        type="button"
                        onClick={handleExit}
                        variant="secondary"
                        className="flex items-center gap-2"
                    >
                        <span>Exit Game Lobby</span>
                        <ChevronLeft className="h-5 w-5" aria-hidden />
                    </AppButton>
                </div>
            </div>
        </>
    );
};

export default SetUp;
