'use client';

import React from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useRouter } from 'next/navigation';
import { useGame } from '@/app/_contexts/Game.context';

function EndGameOptionsCustom() {
    const router = useRouter();
    const {
        sendLobbyMessage,
        sendMessage,
        lobbyState,
        connectedPlayer,
        isSpectator,
    } = useGame();

    const handleReturnHome = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    const rematchRequest = lobbyState?.rematchRequest ?? null;
    const isInitiator =
        rematchRequest && rematchRequest.initiator === connectedPlayer;

    const handleResetRequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', 'reset']);
        } else if (
            rematchRequest.mode === 'reset' &&
            !isInitiator
        ) {
            sendLobbyMessage(['onStartGameAsync']);
        }
    };

    const handleRegularRequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', 'regular']);
        } else if (
            rematchRequest.mode === 'regular' &&
            !isInitiator
        ) {
            sendLobbyMessage(['rematch']);
        }
    };

    let resetButtonText = 'Reset Game/Quick Rematch';
    let resetButtonDisabled = false;
    if (rematchRequest) {
        if (rematchRequest.mode !== 'reset') {
            resetButtonDisabled = true;
            resetButtonText = 'Disabled';
        } else {
            if (isInitiator) {
                resetButtonText = 'Waiting for confirmation...';
                resetButtonDisabled = true;
            } else {
                resetButtonText = 'Confirm Reset';
            }
        }
    }

    let regularButtonText = 'Regular Rematch';
    let regularButtonDisabled = false;
    if (rematchRequest) {
        if (rematchRequest.mode !== 'regular') {
            regularButtonDisabled = true;
            regularButtonText = 'Disabled';
        } else {
            if (isInitiator) {
                regularButtonText = 'Waiting for confirmation...';
                regularButtonDisabled = true;
            } else {
                regularButtonText = 'Confirm Rematch';
            }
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
            {process.env.NEXT_PUBLIC_DISABLE_CREATE_GAMES === 'false' ? (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Maintenance</h3>
                    <hr className="mb-5 border-border" />
                    <span className={descClass}>
                        Rematching has been disabled as we are about to begin a quick maintenance. Be back soon!
                    </span>
                </section>
            ) : (
                !isSpectator && (
                    <section className={sectionClass}>
                        <h3 className="mb-2 text-lg font-semibold">Rematch</h3>
                        <hr className="mb-5 border-border" />
                        <div className="flex flex-row items-center mb-5">
                            <AppButton
                                variant="primary"
                                onClick={handleResetRequestOrConfirm}
                                disabled={resetButtonDisabled}
                            >
                                {resetButtonText}
                            </AppButton>
                            <span className={descClass}>
                                Restart the current game with no deck changes.
                            </span>
                        </div>
                        <div className="flex flex-row items-center mb-5">
                            <AppButton
                                variant="primary"
                                onClick={handleRegularRequestOrConfirm}
                                disabled={regularButtonDisabled}
                            >
                                {regularButtonText}
                            </AppButton>
                            <span className={descClass}>
                                Return to lobby to start a new game with the same opponent.
                            </span>
                        </div>
                    </section>
                )
            )}
        </>
    );
}

export default EndGameOptionsCustom;
