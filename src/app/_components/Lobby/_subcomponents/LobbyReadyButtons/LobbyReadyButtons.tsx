import React, { useEffect, useState } from 'react';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { GamesToWinMode } from '@/app/_constants/constants';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

interface ILobbyReadyButtonsProps {
    readyStatus: boolean;
    isOwner: boolean;
    blockError?: boolean;
    hasDeck?: boolean;
}

const readyDotClass = (ready: boolean) =>
    `mr-2 mt-[7px] h-[15px] w-[15px] rounded-full border border-black ${ready ? 'bg-emerald-400' : 'bg-red-500'}`;

function LobbyReadyButtons({ readyStatus, isOwner, blockError = false, hasDeck = true }: ILobbyReadyButtonsProps) {
    const { sendLobbyMessage, lobbyState, connectedPlayer } = useGame();
    const [confirmConcede, setConfirmConcede] = useState<boolean>(false);

    const opponentUser = lobbyState?.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer);
    const opponentReady = opponentUser?.ready || false;
    const bothReady = readyStatus && opponentReady;

    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const isBo3AfterFirstGame = isBo3Mode && currentGameNumber > 1;

    useEffect(() => {
        if (confirmConcede) {
            const timer = setTimeout(() => setConfirmConcede(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [confirmConcede]);

    const handleReadyClick = () => {
        sendLobbyMessage(['setReadyStatus', !readyStatus]);
    };

    const handleStartGame = () => {
        sendLobbyMessage(['startGameAsync']);
    };

    const handleConcedeClick = () => {
        if (!confirmConcede) {
            setConfirmConcede(true);
        } else {
            sendLobbyMessage(['concedeBo3']);
            setConfirmConcede(false);
        }
    };

    if (!opponentUser) {
        return null;
    }

    if (!hasDeck) {
        return (
            <p className="mt-4 text-center text-sm font-medium text-destructive">
                Please import a deck before readying up.
            </p>
        );
    }

    if (isBo3AfterFirstGame && bothReady) {
        return (
            <div className="flex items-center justify-center gap-2">
                <span className={readyDotClass(readyStatus)} />
                <p className="mt-[6px] text-base font-medium text-foreground">
                    Both players are ready. Starting game...
                </p>
            </div>
        );
    }

    if (bothReady && isOwner && !isBo3AfterFirstGame) {
        return (
            <div className="flex flex-col items-center gap-4">
                <div className="flex items-center justify-center gap-2">
                    <span className={readyDotClass(readyStatus)} />
                    <p className="mt-[6px] text-base font-medium text-foreground">
                        Both players are ready.
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <AppButton variant="primary" onClick={handleStartGame}>
                        Start Game
                    </AppButton>
                    <AppButton
                        variant="secondary"
                        onClick={handleReadyClick}
                    >
                        {readyStatus ? 'Unready' : 'Ready'}
                    </AppButton>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2">
                <span className={readyDotClass(readyStatus)} />
                <AppButton
                    variant="primary"
                    onClick={handleReadyClick}
                    disabled={blockError}
                >
                    {readyStatus ? 'Unready' : 'Ready'}
                </AppButton>
            </div>
            {isBo3AfterFirstGame && (
                <AppButton
                    variant="danger"
                    onClick={handleConcedeClick}
                >
                    {confirmConcede ? 'Are you sure?' : 'Concede'}
                </AppButton>
            )}
        </div>
    );
}

export default LobbyReadyButtons;

