'use client';

import React from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useRouter } from 'next/navigation';
import { useGame } from '@/app/_contexts/Game.context';

function EndGameOptionsQuickMatch() {
    const router = useRouter();
    const {
        sendLobbyMessage,
        sendMessage,
        resetStates,
        lobbyState,
        connectedPlayer,
        isSpectator,
    } = useGame();

    const rematchRequest = lobbyState?.rematchRequest;
    const isRequestInitiator =
        rematchRequest && rematchRequest.initiator === connectedPlayer;

    const handleReturnHome = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    const handleRequeue = async () => {
        sendMessage('requeue');
        resetStates();
        router.push('/quickGame');
    };

    const handleRematchClick = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', 'regular']);
        } else if (
            rematchRequest.mode === 'regular' &&
            !isRequestInitiator
        ) {
            sendLobbyMessage(['rematch']);
        }
    };

    let rematchButtonText = 'Request Rematch';
    let rematchButtonDisabled = false;
    if (rematchRequest) {
        if (isRequestInitiator) {
            rematchButtonText = 'Waiting for confirmation…';
            rematchButtonDisabled = true;
        } else {
            rematchButtonText = 'Confirm Rematch';
        }
    }

    const sectionClass = 'mb-14';
    const descClass = 'ml-8 text-muted-foreground text-sm font-medium leading-tight';

    return (
        <>
            <section className={sectionClass}>
                <h3 className="mb-2 text-lg font-semibold">Home</h3>
                <hr className="mb-5 border-border" />
                <div className="flex flex-row items-center mb-5">
                    <AppButton variant="danger" onClick={handleReturnHome}>
                        Return Home
                    </AppButton>
                    <span className={descClass}>Return to main page.</span>
                </div>
            </section>
            {!isSpectator && (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Rematch</h3>
                    <hr className="mb-5 border-border" />
                    <div className="flex flex-row items-center mb-5">
                        <AppButton
                            variant="primary"
                            onClick={handleRequeue}
                        >
                            New Quick Match
                        </AppButton>
                        <span className={descClass}>
                            Reenter the queue for a new opponent.
                        </span>
                    </div>
                    <div className="flex flex-row items-center">
                        <AppButton
                            variant="primary"
                            onClick={handleRematchClick}
                            disabled={rematchButtonDisabled}
                        >
                            {rematchButtonText}
                        </AppButton>
                        <span className={descClass}>
                            {rematchRequest
                                ? isRequestInitiator
                                    ? 'Waiting for your opponent to confirm rematch.'
                                    : 'Confirm you wish to rematch with your opponent.'
                                : 'Return to lobby to start a new game with the same opponent.'}
                        </span>
                    </div>
                </section>
            )}
        </>
    );
}

export default EndGameOptionsQuickMatch;
