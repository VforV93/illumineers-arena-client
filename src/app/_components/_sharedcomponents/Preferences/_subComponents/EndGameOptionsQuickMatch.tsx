'use client';

import React from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useRouter } from 'next/navigation';
import { useGame } from '@/app/_contexts/Game.context';
import Bo3ScoreDisplay from './Bo3ScoreDisplay';
import { GamesToWinMode, IBo3SetEndResult, RematchMode } from '@/app/_constants/constants';
import { useRequeueAfterGame } from '@/app/_hooks/useRequeueAfterGame';
import { useRankingQuery } from '@/app/_hooks/queries/useRankingQuery';
import RankedProgressSummary from '@/app/_components/_sharedcomponents/RankedProgressSummary/RankedProgressSummary';

function EndGameOptionsQuickMatch() {
    const router = useRouter();
    const {
        sendLobbyMessage,
        sendMessage,
        resetStates,
        lobbyState,
        connectedPlayer,
        isSpectator,
        rankingUpdate,
    } = useGame();
    const { requeuePending, handleRequeue, requeueErrorModal } = useRequeueAfterGame();
    const { tierConfig } = useRankingQuery();

    const [confirmConcedeBo3, setConfirmConcedeBo3] = React.useState(false);

    const proceedToNextGameCountdownEndsAt = lobbyState?.proceedToNextGameCountdownEndsAt as number | undefined;
    const [countdownSeconds, setCountdownSeconds] = React.useState(0);

    React.useEffect(() => {
        if (typeof proceedToNextGameCountdownEndsAt !== 'number') {
            const resetId = setTimeout(() => setCountdownSeconds(0), 0);
            return () => clearTimeout(resetId);
        }
        const endsAt = proceedToNextGameCountdownEndsAt;
        const tick = () => {
            setCountdownSeconds(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
        };
        const firstId = setTimeout(tick, 0);
        const interval = setInterval(tick, 1000);
        return () => {
            clearTimeout(firstId);
            clearInterval(interval);
        };
    }, [proceedToNextGameCountdownEndsAt]);

    // Bo3 state
    const winHistory = lobbyState?.winHistory || null;
    const gamesToWinMode = winHistory?.gamesToWinMode || GamesToWinMode.BestOfOne;
    const winsPerPlayer: Record<string, number> = winHistory?.winsPerPlayer || {};
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const hasConfirmedNextGame = lobbyState?.hasConfirmedNextGame || false;
    const setEndResult: IBo3SetEndResult | null = winHistory?.setEndResult || null;

    const isBo3Mode = gamesToWinMode === GamesToWinMode.BestOfThree;
    const isBo3SetComplete = isBo3Mode && !!setEndResult;

    // Rematch state
    const rematchRequest = lobbyState?.rematchRequest;
    const isRequestInitiator =
        rematchRequest && rematchRequest.initiator === connectedPlayer;

    React.useEffect(() => {
        if (confirmConcedeBo3) {
            const timer = setTimeout(() => setConfirmConcedeBo3(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [confirmConcedeBo3]);

    const handleReturnHome = () => {
        sendMessage('manualDisconnect');
        router.push('/');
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
        } else if (rematchRequest.mode === RematchMode.NewBo3 && !isRequestInitiator) {
            sendLobbyMessage(['rematch']);
        }
    };

    const handleRematchClick = () => {
        if (isBo3Mode) {
            handleNewBo3RequestOrConfirm();
            return;
        }

        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', RematchMode.Regular]);
        } else if (rematchRequest.mode === RematchMode.Regular && !isRequestInitiator) {
            sendLobbyMessage(['rematch']);
        }
    };

    let rematchButtonText = 'Request Rematch';
    let rematchButtonDisabled = false;

    let newBo3ButtonText = 'Rematch Best-of-Three';
    let newBo3ButtonDisabled = isBo3Mode ? isBo3SetComplete === false : false;

    if (rematchRequest) {
        if (rematchRequest.mode === RematchMode.NewBo3) {
            if (isRequestInitiator) {
                newBo3ButtonText = 'Waiting for confirmation…';
                newBo3ButtonDisabled = true;
            } else {
                newBo3ButtonText = 'Confirm New Best-of-Three';
            }
        } else if (!isBo3Mode) {
            if (isRequestInitiator) {
                rematchButtonText = 'Waiting for confirmation…';
                rematchButtonDisabled = true;
            } else {
                rematchButtonText = 'Confirm Rematch';
            }
        } else {
            newBo3ButtonDisabled = true;
        }
    }

    const readyForNextGameText =
        hasConfirmedNextGame
            ? 'Waiting for opponent…'
            : `Ready for Next Game${!isBo3SetComplete && countdownSeconds > 0 ? ` (${countdownSeconds}s)` : ''}`;
    const readyForNextGameDisabled = hasConfirmedNextGame;

    const isRanked = lobbyState?.gameType === 'Ranked' || lobbyState?.matchmakingType === 'Ranked';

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
            {isRanked && rankingUpdate && (
                <RankedProgressSummary
                    snapshot={rankingUpdate}
                    tierConfig={tierConfig}
                    disableAnimation
                />
            )}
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
                    {!isBo3SetComplete && (
                        <div className="flex flex-row items-center mb-5">
                            <AppButton
                                variant="primary"
                                onClick={handleProceedToNextGame}
                                disabled={readyForNextGameDisabled || requeuePending}
                            >
                                {readyForNextGameText}
                            </AppButton>
                            <span className={descClass}>
                                Confirm you are ready to begin the next game of this set.
                            </span>
                        </div>
                    )}
                    {!isBo3SetComplete && (
                        <div className="flex flex-row items-center mb-5">
                            <AppButton
                                variant="danger"
                                onClick={handleConcedeBo3}
                                disabled={requeuePending}
                            >
                                {confirmConcedeBo3 ? 'Are you sure?' : 'Concede Best-of-Three'}
                            </AppButton>
                            <span className={descClass}>
                                Concede the remaining games in this best-of-three set.
                            </span>
                        </div>
                    )}
                    {isBo3SetComplete && (
                        <>
                            <h3 className="mb-2 text-lg font-semibold">Rematch</h3>
                            <hr className="mb-5 border-border" />
                            <div className="flex flex-row items-center mb-5">
                                <AppButton
                                    variant="primary"
                                    onClick={() => void handleRequeue()}
                                    disabled={requeuePending}
                                >
                                    {requeuePending ? 'Queueing…' : isRanked ? 'New Ranked Match' : 'New Quick Match'}
                                </AppButton>
                                <span className={descClass}>
                                    Reenter the queue for a new opponent.
                                </span>
                            </div>
                            <div className="flex flex-row items-center">
                                <AppButton
                                    variant="primary"
                                    onClick={handleNewBo3RequestOrConfirm}
                                    disabled={newBo3ButtonDisabled || requeuePending}
                                >
                                    {newBo3ButtonText}
                                </AppButton>
                                <span className={descClass}>
                                    Start another best-of-three with your opponent.
                                </span>
                            </div>
                        </>
                    )}
                </section>
            )}
            {!isSpectator && !isBo3Mode && !lobbyState?.isBotGame && (
                <section className={sectionClass}>
                    <h3 className="mb-2 text-lg font-semibold">Rematch</h3>
                    <hr className="mb-5 border-border" />
                    <div className="flex flex-row items-center mb-5">
                        <AppButton
                            variant="primary"
                            onClick={() => void handleRequeue()}
                            disabled={requeuePending}
                        >
                            {requeuePending ? 'Queueing…' : isRanked ? 'New Ranked Game' : 'New Quick Game'}
                        </AppButton>
                        <span className={descClass}>
                            Reenter the queue for a new opponent.
                        </span>
                    </div>
                    <div className="flex flex-row items-center">
                        <AppButton
                            variant="primary"
                            onClick={handleRematchClick}
                            disabled={rematchButtonDisabled || requeuePending}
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
            <section className={sectionClass}>
                <h3 className="mb-2 text-lg font-semibold">Home</h3>
                <hr className="mb-5 border-border" />
                <div className="flex flex-row items-center mb-5">
                    <AppButton variant="danger" onClick={handleReturnHome} disabled={requeuePending}>
                        Return Home
                    </AppButton>
                    <span className={descClass}>Return to main page.</span>
                </div>
            </section>
            {requeueErrorModal}
        </>
    );
}

export default EndGameOptionsQuickMatch;
