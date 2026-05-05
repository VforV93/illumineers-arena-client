'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/app/_contexts/Game.context';
import { useUser } from '@/app/_contexts/User.context';
import { useQueue } from '@/app/_contexts/Queue.context';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { runQuickMatchRequeueAfterGame } from '@/app/_utils/quickMatchRequeueAfterGame';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';

const REQUEUE_ERROR_MODAL_TITLE = 'Could not re-enter the queue';
/** Above `LobbyConcededPopup` / game overlays that use `z-[9999]`. */
const REQUEUE_ERROR_MODAL_Z_INDEX = 10_000;

export function useRequeueAfterGame() {
    const router = useRouter();
    const { lobbyState, connectedPlayer, sendMessage, resetStates } = useGame();
    const { user } = useUser();
    const { enterBackgroundQueue } = useQueue();
    const { format: casualFormat, gamesToWinMode: casualGamesToWin } = useMatchSettings('casual');
    const { format: rankedFormat, gamesToWinMode: rankedGamesToWin } = useMatchSettings('ranked');

    const [requeuePending, setRequeuePending] = useState(false);
    const requeueRunningRef = useRef(false);
    const [requeueErrorOpen, setRequeueErrorOpen] = useState(false);
    const [requeueErrorMessage, setRequeueErrorMessage] = useState('');

    const handleRequeue = useCallback(async () => {
        if (requeueRunningRef.current) return;
        requeueRunningRef.current = true;
        setRequeuePending(true);
        const requeueRoute = lobbyState?.gameType === 'Ranked' ? '/rankedGame' : '/quickGame';
        const isRanked = lobbyState?.gameType === 'Ranked';
        const formatFallback = isRanked ? rankedFormat : casualFormat;
        const gamesToWinFallback = isRanked ? rankedGamesToWin : casualGamesToWin;
        try {
            const result = await runQuickMatchRequeueAfterGame({
                lobbyState,
                connectedPlayer,
                sendMessage,
                resetStates,
                router,
                enterBackgroundQueue,
                user,
                formatFallback,
                gamesToWinFallback,
                winHistoryGamesToWinMode: lobbyState?.winHistory?.gamesToWinMode,
                matchmakingType: lobbyState?.gameType,
                requeueRoute,
            });
            if (!result.ok && !('silent' in result && result.silent)) {
                setRequeueErrorMessage(result.message);
                setRequeueErrorOpen(true);
            }
        } finally {
            requeueRunningRef.current = false;
            setRequeuePending(false);
        }
    }, [
        lobbyState,
        connectedPlayer,
        sendMessage,
        resetStates,
        router,
        enterBackgroundQueue,
        user,
        rankedFormat,
        rankedGamesToWin,
        casualFormat,
        casualGamesToWin,
    ]);

    const handleRequeueErrorClose = useCallback(() => {
        setRequeueErrorOpen(false);
        setRequeueErrorMessage('');
        resetStates();
        router.push('/');
    }, [resetStates, router]);

    const requeueErrorModal = useMemo(
        () => (
            <ErrorModal
                open={requeueErrorOpen}
                onClose={handleRequeueErrorClose}
                title={REQUEUE_ERROR_MODAL_TITLE}
                errors={requeueErrorMessage}
                zIndex={REQUEUE_ERROR_MODAL_Z_INDEX}
            />
        ),
        [requeueErrorOpen, requeueErrorMessage, handleRequeueErrorClose]
    );

    return {
        requeuePending,
        handleRequeue,
        requeueErrorModal,
    };
}
