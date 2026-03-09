import React, { useEffect, useRef } from 'react';
import { Card } from '@/app/_components/ui/card';
import { ILobbyUserProps, IPlayersProps } from '../LobbyTypes';
import { useGame } from '@/app/_contexts/Game.context';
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
            className={`flex h-full w-full items-center rounded-[1.1em] border-0 bg-black/50 px-3 py-2 sm:px-4 sm:py-3 backdrop-blur-[30px] ${
                isLobbyView ? '' : 'lg:flex-row'
            }`}
        >
            <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row sm:justify-between">
                {/* Connected player */}
                <div className="flex flex-1 flex-col items-center gap-2 sm:flex-row sm:justify-start">
                    <PlayerAvatar avatar={connectedUser?.avatar} size={64} role={connectedUser?.role} />
                    <p
                        className="text-center font-barlow text-base font-semibold text-foreground sm:text-left sm:text-lg md:text-xl"
                        style={connectedUser?.ready ? { color: 'green' } : undefined}
                    >
                        {connectedUser ? connectedUser.username : connectedPlayer}
                    </p>
                </div>

                {/* VS label */}
                <p className="text-center text-xl font-bold text-foreground/90 md:text-2xl">vs</p>

                {/* Opponent */}
                <div className="flex flex-1 flex-col items-center gap-2 sm:flex-row sm:justify-end">
                    <PlayerAvatar avatar={opponentUser?.avatar} size={64} role={opponentUser?.role} />
                    <p
                        className={`text-center font-barlow text-base font-semibold sm:text-right sm:text-lg md:text-xl ${
                            opponentUser ? 'text-foreground' : 'text-foreground/20'
                        }`}
                        style={opponentUser?.ready ? { color: 'green' } : undefined}
                    >
                        {opponentUser ? opponentUser.username : 'Opponent'}
                    </p>
                </div>
            </div>
        </Card>
    );
};

export default Players;
