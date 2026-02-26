'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Players from '../_components/Lobby/Players/Players';
import Deck from '../_components/Lobby/Deck/Deck';
import SetUp from '../_components/Lobby/SetUp/SetUp';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useGame } from '@/app/_contexts/Game.context';

const Lobby = () => {
    const pathname = usePathname();
    const isLobbyView = pathname === '/lobby';
    const { lobbyState } = useGame();
    const router = useRouter();

    useEffect(() => {
        if (lobbyState && lobbyState.gameOngoing) {
            router.push('/GameBoard');
        }
    }, [lobbyState, router]);

    if (!lobbyState) {
        return null;
    }

    return (
        <div
            className="flex h-[100dvh] w-full flex-col overflow-hidden bg-cover bg-center p-4 lg:flex-row lg:gap-4"
            style={{
                backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            }}
        >
            <div className="flex min-h-0 flex-1 justify-center lg:w-1/3">
                <SetUp />
            </div>
            <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4 lg:mt-0 lg:w-2/3 lg:flex-row">
                <div className="flex min-h-0 flex-1 justify-center lg:w-1/4">
                    <Players isLobbyView={isLobbyView} />
                </div>
                <div className="flex min-h-0 flex-[2] justify-center lg:w-3/4">
                    <Deck />
                </div>
            </div>
        </div>
    );
};

export default Lobby;
