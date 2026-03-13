import React, { useEffect, useRef } from 'react';
import { Card } from '@/app/_components/ui/card';
import { ILobbyUserProps, IPlayersProps } from '../LobbyTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';

const Players: React.FC<IPlayersProps> = ({ isLobbyView }) => {
    const { connectedPlayer, lobbyState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const opponentUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer) : null;

    const previousOpponentIdRef = useRef<string | null | undefined>(undefined);
    const { playFoundOpponentSound } = useSoundHandler();

    useEffect(() => {
        const currentOpponentId = opponentUser?.id ?? null;
        const previousOpponentId = previousOpponentIdRef.current;

        const isInitialized = previousOpponentId !== undefined;
        const opponentJustJoined = previousOpponentId === null && currentOpponentId !== null;

        if (isInitialized && opponentJustJoined && connectedUser?.id === lobbyState?.lobbyOwnerId) {
            playFoundOpponentSound();
        }

        previousOpponentIdRef.current = currentOpponentId;
    }, [opponentUser, playFoundOpponentSound, connectedUser?.id, lobbyState?.lobbyOwnerId]);

    return (
        <Card
            className={`flex h-full w-full flex-col justify-center rounded-[1.1em] border-0 bg-black/50 pt-3 backdrop-blur-[30px] ${isLobbyView ? '' : 'lg:flex-row'}`}
        >
            <div className="flex w-full flex-col items-center justify-center">
                <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center">
                    <div className="flex w-full flex-col items-center gap-2.5 px-4 py-0 lg:px-8">
                        <PlayerAvatar avatar={connectedUser?.avatar} size={100} role={connectedUser?.role} />
                        <p
                            className="text-center font-barlow text-xl font-semibold text-white"
                            style={connectedUser?.ready ? { color: 'green' } : undefined}
                        >
                            {connectedUser ? connectedUser.username : connectedPlayer}
                        </p>
                    </div>
                </div>
                <p className="text-center text-2xl font-bold text-white">vs</p>
                <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center">
                    <div className="flex w-full flex-col items-center gap-2.5 px-4 py-0 lg:px-8">
                        <PlayerAvatar avatar={opponentUser?.avatar} size={100} role={opponentUser?.role} />
                        <p
                            className={`text-center font-barlow text-xl font-semibold ${opponentUser ? 'text-white' : 'text-white/15'}`}
                            style={opponentUser?.ready ? { color: 'green' } : undefined}
                        >
                            {opponentUser ? opponentUser.username : 'Opponent'}
                        </p>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default Players;
