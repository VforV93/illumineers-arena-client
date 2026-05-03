'use client';
import React, { useEffect } from 'react';
import FoundGame from '@/app/_components/QuickGame/FoundGame/FoundGame';
import { useGame } from '@/app/_contexts/Game.context';
import SearchingForGame from '@/app/_components/QuickGame/SearchingForGame/SearchingForGame';
import { usePathname, useRouter } from 'next/navigation';
import { useQueue } from '@/app/_contexts/Queue.context';

const QuickGame: React.FC = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { lobbyState, gameState, sendMessage } = useGame();
    const { recordDecline } = useQueue();

    const handleExit = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    }

    const handleDecline = () => {
        recordDecline();
        sendMessage('manualDisconnect');
        router.push('/');
    }

    useEffect(() => {
        if (gameState) {
            router.replace('/GameBoard');
        } else {
            // Avoid a redundant navigation to the same route (can trigger Next
            // route preloading and the "preloaded but not used" dev warnings).
            if (pathname !== '/quickGame' && pathname !== '/rankedGame') router.replace(pathname);
        }
    }, [router, pathname, gameState, lobbyState]);

    return (
        <div 
            className="h-[100dvh] overflow-hidden bg-cover bg-center"

        >
            <div className="mx-auto flex flex-col items-center justify-center h-full">
                {lobbyState ? (
                    <FoundGame onDecline={handleDecline} />
                ) : (
                    <SearchingForGame leaveQueue={handleExit} />
                )}
            </div>
        </div>
    );
};

export default QuickGame;