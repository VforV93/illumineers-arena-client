'use client';

import React from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useRouter } from 'next/navigation';
import { useGame } from '@/app/_contexts/Game.context';
import Bo3ScoreDisplay from './Bo3ScoreDisplay';
import { GamesToWinMode, IBo3SetEndResult, RematchMode } from '@/app/_constants/constants';

function EndGameOptionsCustom() {
    const router = useRouter();
    const {
        sendLobbyMessage,
        sendMessage,
        lobbyState,
        connectedPlayer,
        isSpectator,
    } = useGame();

    const [confirmConcedeBo3, setConfirmConcedeBo3] = React.useState(false);

    const handleReturnHome = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    const winHistory = lobbyState?.winHistory || null;
    const gamesToWinMode = winHistory?.gamesToWinMode || GamesToWinMode.BestOfOne;
    const winsPerPlayer: Record<string, number> = winHistory?.winsPerPlayer || {};
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const hasConfirmedNextGame = lobbyState?.hasConfirmedNextGame || false;
    const setEndResult: IBo3SetEndResult | null = winHistory?.setEndResult || null;

    const isBo3Mode = gamesToWinMode === GamesToWinMode.BestOfThree;
    const isBo3SetComplete = isBo3Mode && !!setEndResult;

    const rematchRequest = lobbyState?.rematchRequest ?? null;
    const isInitiator =
        rematchRequest && rematchRequest.initiator === connectedPlayer;

    React.useEffect(() => {
        if (confirmConcedeBo3) {
            const timer = setTimeout(() => setConfirmConcedeBo3(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [confirmConcedeBo3]);

    const handleResetRequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', RematchMode.Reset]);
        } else if (
            rematchRequest.mode === RematchMode.Reset &&
            !isInitiator
        ) {
            sendLobbyMessage(['startGameAsync']);
        }
    };

    const handleRegularRequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', RematchMode.Regular]);
        } else if (
            rematchRequest.mode === RematchMode.Regular &&
            !isInitiator
        ) {
            sendLobbyMessage(['rematch']);
        }
    };

    const handleProceedToNextGame = () => {
        sendLobbyMessage(['proceedToNextBo3Game']);
    };

    const handleConcedeBo3 = () => {
        if (!confirmConcedeBo3) {
            setConfirmConcedeBo3(true);
        } else {
            sendLobbyMessage(['concedeBo3']);
            setConfirmConcedeBo3(false);
        }
    };

    const handleNewBo3RequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', RematchMode.NewBo3]);
        } else if (rematchRequest.mode === RematchMode.NewBo3 && !isInitiator) {
            sendLobbyMessage(['rematch']);
        }
    };

    let resetButtonText = 'Reset Game/Quick Rematch';
    let resetButtonDisabled = false;
    if (rematchRequest) {
        if (rematchRequest.mode !== RematchMode.Reset) {
            resetButtonDisabled = true;
            resetButtonText = 'Disabled';
        } else if (isInitiator) {
            resetButtonText = 'Waiting for confirmation...';
            resetButtonDisabled = true;
        } else {
            resetButtonText = 'Confirm Reset';
        }
    }

    let regularButtonText = 'Regular Rematch';
    let regularButtonDisabled = false;
    if (rematchRequest) {
        if (rematchRequest.mode !== RematchMode.Regular) {
            regularButtonDisabled = true;
            regularButtonText = 'Disabled';
        } else if (isInitiator) {
            regularButtonText = 'Waiting for confirmation...';
            regularButtonDisabled = true;
        } else {
            regularButtonText = 'Confirm Rematch';
        }
    }

    let newBo3ButtonText = 'Rematch Best-of-Three';
    let newBo3ButtonDisabled = isBo3Mode ? isBo3SetComplete === false : false;
    if (rematchRequest) {
        if (rematchRequest.mode === RematchMode.NewBo3) {
            if (isInitiator) {
                newBo3ButtonText = 'Waiting for confirmation...';
                newBo3ButtonDisabled = true;
            } else {
                newBo3ButtonText = 'Confirm New Best-of-Three';
            }
        } else if (isBo3Mode) {
            newBo3ButtonDisabled = true;
        }
    }

    const readyForNextGameText = hasConfirmedNextGame ? 'Waiting for opponent…' : 'Ready for Next Game';
    const readyForNextGameDisabled = hasConfirmedNextGame;

    const sectionClass = 'mb-14';
    const descClass = 'ml-8 text-muted-foreground text-sm font-medium leading-tight';

    const playersForScore =
        (lobbyState?.users as Array<{ id: string; username: string }> | undefined)?.reduce(
            (acc, user) => {
                acc[user.id] = { user: { username: user.username } };
                return acc;
            },
            {} as Record<string, { user?: { username?: string } }>
        ) || {};

    return (
        <>
            {isBo3Mode && (
                <section className={sectionClass}>
                    <Bo3ScoreDisplay
                        currentGameNumber={currentGameNumber}
                        winsPerPlayer={winsPerPlayer}
                        players={playersForScore}
                        connectedPlayer={connectedPlayer}
                        isBo3SetComplete={isBo3SetComplete}
                        setEndResult={setEndResult}
                        isSpectator={isSpectator}
                        playerNames={winHistory?.playerNames || {}}
                    />
                </section>
            )}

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
            {process.env.NEXT_PUBLIC_DISABLE_CREATE_GAMES === 'true' ? (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Maintenance</h3>
                    <hr className="mb-5 border-border" />
                    <span className={descClass}>
                        Rematching has been disabled as we are about to begin a quick maintenance. Be back soon!
                    </span>
                </section>
            ) : (
                !isSpectator && !lobbyState?.isBotGame && (
                    <section className={sectionClass}>
                        <h3 className="mb-2 text-lg font-semibold">
                            {isBo3Mode ? 'Best-of-Three' : 'Rematch'}
                        </h3>
                        <hr className="mb-5 border-border" />

                        {isBo3Mode ? (
                            <>
                                {!isBo3SetComplete && (
                                    <div className="flex flex-row items-center mb-5">
                                        <AppButton
                                            variant="primary"
                                            onClick={handleProceedToNextGame}
                                            disabled={readyForNextGameDisabled}
                                        >
                                            {readyForNextGameText}
                                        </AppButton>
                                        <span className={descClass}>
                                            Confirm you are ready to start the next game of this set.
                                        </span>
                                    </div>
                                )}
                                <div className="flex flex-row items-center mb-5">
                                    <AppButton
                                        variant="danger"
                                        onClick={handleConcedeBo3}
                                    >
                                        {confirmConcedeBo3 ? 'Are you sure?' : 'Concede Best-of-Three'}
                                    </AppButton>
                                    <span className={descClass}>
                                        Concede the remaining games in this best-of-three set.
                                    </span>
                                </div>
                                {isBo3SetComplete && (
                                    <div className="flex flex-row items-center mb-5">
                                        <AppButton
                                            variant="primary"
                                            onClick={handleNewBo3RequestOrConfirm}
                                            disabled={newBo3ButtonDisabled}
                                        >
                                            {newBo3ButtonText}
                                        </AppButton>
                                        <span className={descClass}>
                                            Start another best-of-three with your opponent.
                                        </span>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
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
                            </>
                        )}
                    </section>
                )
            )}
        </>
    );
}

export default EndGameOptionsCustom;
