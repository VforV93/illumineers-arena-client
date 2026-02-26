'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/app/_components/ui/card';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { useRouter } from 'next/navigation'
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { Role } from '@/app/_utils/roleUtils';


const FoundGame: React.FC = () => {
    const { lobbyState, connectedPlayer, gameState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const opponentUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer) : null;

    // set opponent
    const titleOpponent = opponentUser ? opponentUser.username : null;
    const router = useRouter();
    const [countdownText, setCountdownText] = useState('Connecting...');

    const hasPlayedSoundRef = useRef(false);
    const { playFoundOpponentSound } = useSoundHandler();

    useEffect(() => {
        if (gameState) {
            router.push('/GameBoard');
        } else {
            setCountdownText(lobbyState.matchingCountdownText);
            router.push('/quickGame');
        }
    }, [router, gameState, lobbyState]);

    useEffect(() => {
        if (!hasPlayedSoundRef.current) {
            playFoundOpponentSound();
            hasPlayedSoundRef.current = true;
        }
    }, [playFoundOpponentSound]);

    return (
        <Card className="w-[42rem] bg-[#122237] border-[3px] border-[#122237] rounded-[15px] p-[30px] flex flex-col items-center">
            <div className="flex flex-col items-center">
                <h2 className="font-barlow font-semibold text-[2em] text-center text-foreground">
                    Match found!
                </h2>
                <p className="font-barlow font-semibold text-[1.5em] text-center text-foreground">
                    {countdownText}
                </p>
            </div>
            <div className="flex flex-row justify-between w-full h-[12.1rem] pl-[15px] mt-5">
                <div className="flex flex-col items-center relative w-[14.2rem] h-[12.1rem]">
                    <PlayerAvatar 
                        avatar={connectedUser?.avatar} 
                        size={100}
                        role={connectedUser?.role as Role}
                    />
                    <p className="font-barlow font-semibold text-[1.5em] text-center text-foreground mt-3">
                        {connectedUser?.username}
                    </p>
                </div>
                <h2 className="font-barlow font-semibold text-[2em] text-center text-foreground flex items-center">
                    Vs
                </h2>
                <div className="flex flex-col items-center relative w-[14.2rem] h-[12.1rem]">
                    <PlayerAvatar 
                        avatar={opponentUser?.avatar} 
                        size={100}
                        role={opponentUser?.role as Role}
                    />
                    <p className="font-barlow font-semibold text-[1.5em] text-center text-foreground mt-3">
                        {titleOpponent ?? 'Opponent'}
                    </p>
                </div>
            </div>
        </Card>
    );
};

export default FoundGame;