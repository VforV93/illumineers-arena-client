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
    const [startAnimation, setStartAnimation] = useState(false);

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
        const timer = setTimeout(() => setStartAnimation(true), 50);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!hasPlayedSoundRef.current) {
            playFoundOpponentSound();
            hasPlayedSoundRef.current = true;
        }
    }, [playFoundOpponentSound]);

    return (
        <div className="flex w-full items-center justify-center pb-10">
            <Card className="w-full max-w-3xl text-sm text-foreground/90 rounded-2xl border border-border bg-black/60 py-6 md:py-7 leading-relaxed shadow-lg flex flex-col items-center overflow-hidden">
                <div className="flex flex-col items-center gap-1 mb-6">
                    <h2 className="font-barlow font-extrabold text-[2.1em] text-center text-foreground tracking-[0.18em] uppercase">
                        Match found!
                    </h2>
                    <p className="font-barlow font-medium text-[1.05em] text-center text-amber-300  tracking-[0.12em] uppercase flex items-baseline gap-2">
                        {countdownText}
                    </p>
                </div>

                <div className="relative w-full h-[12.1rem]">
                    {/* Left player sliding from left */}
                    <div
                        className={`absolute inset-y-0 left-0 flex items-center transition-transform duration-700 ease-out -translate-y-8 ${startAnimation ? 'translate-x-[0%]' : '-translate-x-[160%]'
                            }`}
                    >
                        <div className="flex flex-col items-center w-[14.2rem] h-[12.1rem]">
                            <PlayerAvatar
                                avatar={connectedUser?.avatar}
                                size={100}
                                role={connectedUser?.role as Role}
                            />
                            <div className="mt-3 w-full">
                                <div
                                    className="relative flex items-center pl-3 pr-8 py-1.5 bg-slate-800/80 min-h-[2rem]"
                                    style={{ clipPath: 'polygon(0 0, 0 100%, calc(100% - 3.25rem) 100%, 100% 0%, calc(100% - 3.25rem) 0)' }}
                                >
                                    <span className="font-barlow font-semibold text-[1.1em] text-slate-100 whitespace-nowrap">
                                        {connectedUser?.username}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right player sliding from right */}
                    <div
                        className={`absolute inset-y-0 right-0 flex items-center transition-transform duration-700 ease-out translate-y-8 ${startAnimation ? '-translate-x-[0%]' : 'translate-x-[160%]'
                            }`}
                    >
                        <div className="flex flex-col items-center w-[14.2rem] h-[12.1rem]">
                            <PlayerAvatar
                                avatar={opponentUser?.avatar}
                                size={100}
                                role={opponentUser?.role as Role}
                            />
                            <div className="mt-3 w-full">
                                <div
                                    className="relative flex items-center justify-end pr-3 pl-8 py-1.5 bg-slate-800/80 min-h-[2rem]"
                                    style={{ clipPath: 'polygon(0 100%, 3.25rem 0, 100% 0, 100% 100%, 3.25rem 100%)' }}
                                >
                                    <span className="font-barlow font-semibold text-[1.1em] text-slate-100 whitespace-nowrap">
                                        {titleOpponent ?? 'Opponent'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Central VS */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className="relative flex items-center justify-center mb-1">
                            <span className="font-barlow font-extrabold text-[3.1em] tracking-[0.22em] uppercase text-amber-300">
                                VS
                            </span>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default FoundGame;