'use client';
import React, { useEffect } from 'react';
import FoundGame from '@/app/_components/QuickGame/FoundGame/FoundGame';
import { useGame } from '@/app/_contexts/Game.context';
import SearchingForGame from '@/app/_components/QuickGame/SearchingForGame/SearchingForGame';
import { useRouter } from 'next/navigation';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';

const QuickGame: React.FC = () => {
    const router = useRouter();
    const { lobbyState, gameState, sendMessage } = useGame();

    const handleExit = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    }

    useEffect(() => {
        if (gameState) {
            router.push('/GameBoard');
        } else {
            router.push('/quickGame');
        }
    }, [router, gameState, lobbyState]);

    return (
        <div 
            className="h-[100dvh] overflow-hidden bg-cover bg-center"
            style={{
                backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            }}
        >
            <div className="mx-auto flex flex-col items-center justify-center h-full">
                {lobbyState ? (
                    <FoundGame />
                ) : (
                    <SearchingForGame leaveQueue={handleExit} />
                )}
            </div>
        </div>
    );
};

export default QuickGame;