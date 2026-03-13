import React from 'react';
import SetUpCard from '@/app/_components/Lobby/_subcomponents/SetUpCard/SetUpCard';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import Bo3ScoreCard from '@/app/_components/Lobby/_subcomponents/Bo3ScoreCard/Bo3ScoreCard';
import LobbyConcededPopup from '@/app/_components/Lobby/_subcomponents/LobbyConcededPopup/LobbyConcededPopup';
import { GamesToWinMode, MatchType } from '@/app/_constants/constants';

interface SetUpProps {
    onViewDeck?: () => void;
}

const SetUp: React.FC<SetUpProps> = ({ onViewDeck }) => {
    const { lobbyState, connectedPlayer } = useGame();

    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const setEndResult = winHistory?.setEndResult;

    return (
        <>
            {isBo3Mode && setEndResult && (
                <LobbyConcededPopup gameType={lobbyState?.gameType || MatchType.Custom} />
            )}
            <div className="flex h-full w-full min-h-0 flex-1 flex-col">
                <div className="flex flex-1 flex-col gap-4 md:flex-row md:items-start">
                    {isBo3Mode && (
                        <div className="md:w-1/3">
                            <Bo3ScoreCard
                                readyStatus={connectedUser ? connectedUser.ready : false}
                                owner={lobbyState ? lobbyState.lobbyOwnerId === connectedPlayer : false}
                                showReadyButtons={false}
                            />
                        </div>
                    )}
                    <div className="flex-1">
                        <SetUpCard
                            owner={lobbyState ? lobbyState.lobbyOwnerId === connectedPlayer : false}
                            readyStatus={connectedUser ? connectedUser.ready : false}
                            onViewDeck={onViewDeck}
                        />
                    </div>
                </div>
            </div>
        </>
    );
};

export default SetUp;
