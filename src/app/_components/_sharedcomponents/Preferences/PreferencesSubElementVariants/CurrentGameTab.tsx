'use client';

import React, { useState, useEffect } from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter, useSearchParams } from 'next/navigation';
import BugReport from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReport';

function CurrentGameTab() {
    const { sendMessage, sendGameMessage, connectedPlayer, gameState, isSpectator } = useGame();
    const router = useRouter();
    const searchParams = useSearchParams();
    // For players, gameState.id is the canonical game ID used by the spectate system.
    // For spectators, the game ID is already in the URL via the gameId query param.
    const gameId = gameState?.id ?? searchParams.get('gameId');
    const currentPlayerName = gameState.players[connectedPlayer]?.name;
    const [confirmConcede, setConfirmConcede] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (confirmConcede) {
            const timer = setTimeout(() => setConfirmConcede(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [confirmConcede]);

    const handleConcede = () => {
        if (!confirmConcede) {
            setConfirmConcede(true);
        } else {
            sendGameMessage(['concede', currentPlayerName]);
            setConfirmConcede(false);
        }
    };

    const handleLeaveSpectatorMode = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    const handleShare = async () => {
        if (!gameId) return;
        const url = `${window.location.origin}/spectate/${gameId}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy spectate link to clipboard:', err);
        }
    };

    const sectionClass = 'mb-14';
    const descClass = 'ml-8 text-muted-foreground text-sm font-medium leading-tight';

    return (
        <>
            {isSpectator ? (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Leave</h3>
                    <hr className="mb-5 border-border" />
                    <div className="flex flex-row items-center gap-4">
                        <AppButton
                            variant="danger"
                            onClick={handleLeaveSpectatorMode}
                        >
                            Leave game
                        </AppButton>
                        <span className={descClass}>
                            Stop spectating the game and return to the homepage.
                        </span>
                    </div>
                </section>
            ) : (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Concede</h3>
                    <hr className="mb-5 border-border" />
                    <div className="flex flex-row items-center gap-4">
                        <AppButton
                            variant="danger"
                            onClick={handleConcede}
                        >
                            {confirmConcede ? 'Are you sure?' : 'Concede Game'}
                        </AppButton>
                        <span className={descClass}>
                            Yield current game and abandon. This match will count as a loss.
                        </span>
                    </div>
                </section>
            )}
            <section className={sectionClass}>
                <h3 className="mb-2 text-lg font-semibold">Share</h3>
                <hr className="mb-5 border-border" />
                <div className="flex flex-row items-center gap-4">
                    <AppButton variant="secondary" onClick={handleShare}>
                        {copied ? 'Copied!' : 'Share'}
                    </AppButton>
                    <span className={descClass}>
                        Copy a link anyone can use to spectate this game.
                    </span>
                </div>
            </section>
            <BugReport />
        </>
    );
}

export default CurrentGameTab;
