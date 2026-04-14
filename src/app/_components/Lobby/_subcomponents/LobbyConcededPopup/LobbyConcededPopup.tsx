import React from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter } from 'next/navigation';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { Bo3SetEndedReason, IBo3SetEndResult, MatchType, RematchMode } from '@/app/_constants/constants';
import { useUser } from '@/app/_contexts/User.context';
import { useQueue } from '@/app/_contexts/Queue.context';
import { useMatchSettings } from '@/app/_hooks/useMatchSettings';
import { runQuickMatchRequeueAfterGame } from '@/app/_utils/quickMatchRequeueAfterGame';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';

interface ILobbyConcededPopupProps {
    gameType: MatchType;
}

const LobbyConcededPopup: React.FC<ILobbyConcededPopupProps> = ({ gameType }) => {
    const router = useRouter();
    const { lobbyState, connectedPlayer, sendLobbyMessage, sendMessage, resetStates, isSpectator } = useGame();
    const { user } = useUser();
    const { enterBackgroundQueue } = useQueue();
    const { format: formatFallback, gamesToWinMode: gamesToWinFallback } = useMatchSettings();

    const isQuickMatch = gameType === MatchType.Quick;

    const [requeuePending, setRequeuePending] = React.useState(false);
    const requeueRunningRef = React.useRef(false);
    const [requeueErrorOpen, setRequeueErrorOpen] = React.useState(false);
    const [requeueErrorMessage, setRequeueErrorMessage] = React.useState('');

    const winHistory = lobbyState?.winHistory || null;
    const winsPerPlayer: Record<string, number> = winHistory?.winsPerPlayer || {};
    const playerNames: Record<string, string> = winHistory?.playerNames || {};
    const setEndResult: IBo3SetEndResult | null = winHistory?.setEndResult || null;
    const users = lobbyState?.users;

    const rematchRequest = lobbyState?.rematchRequest || null;
    const isRequestInitiator = rematchRequest && rematchRequest.initiator === connectedPlayer;

    const requeueDisabled =
        setEndResult?.endedReason === Bo3SetEndedReason.BothPlayersLobbyTimeout ||
        (setEndResult?.endedReason === Bo3SetEndedReason.OnePlayerLobbyTimeout &&
            setEndResult.timeoutPlayerId === connectedPlayer);

    const getPlayerName = (playerId: string): string => {
        const user = users?.find((u: ILobbyUserProps) => u.id === playerId);
        return user?.username || playerNames[playerId] || 'Your opponent';
    };

    let endResultDescription = '';
    if (setEndResult) {
        switch (setEndResult.endedReason) {
            case Bo3SetEndedReason.Concede: {
                const concedingPlayerId = setEndResult.concedingPlayerId;
                if (isSpectator) {
                    const playerIndex = users?.findIndex((u: ILobbyUserProps) => u.id === concedingPlayerId) ?? -1;
                    endResultDescription =
                        playerIndex >= 0
                            ? `Player ${playerIndex + 1} conceded`
                            : `${getPlayerName(concedingPlayerId)} conceded`;
                } else if (concedingPlayerId === connectedPlayer) {
                    endResultDescription = 'You conceded';
                } else {
                    endResultDescription = `${getPlayerName(concedingPlayerId)} conceded`;
                }
                break;
            }
            case Bo3SetEndedReason.OnePlayerLobbyTimeout: {
                const timeoutPlayerId = setEndResult.timeoutPlayerId;
                if (isSpectator) {
                    const playerIndex = users?.findIndex((u: ILobbyUserProps) => u.id === timeoutPlayerId) ?? -1;
                    endResultDescription =
                        playerIndex >= 0
                            ? `Player ${playerIndex + 1} timed out`
                            : `${getPlayerName(timeoutPlayerId)} timed out`;
                } else if (timeoutPlayerId === connectedPlayer) {
                    endResultDescription = 'You timed out';
                } else {
                    endResultDescription = `${getPlayerName(timeoutPlayerId)} timed out`;
                }
                break;
            }
            case Bo3SetEndedReason.BothPlayersLobbyTimeout:
                endResultDescription = 'Both players timed out';
                break;
            case Bo3SetEndedReason.WonTwoGames:
                endResultDescription = 'Set completed';
                break;
        }
    }

    const handleReturnHome = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    };

    const handleRequeue = async () => {
        if (requeueRunningRef.current) return;
        requeueRunningRef.current = true;
        setRequeuePending(true);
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
                winHistoryGamesToWinMode: winHistory?.gamesToWinMode,
            });
            if (!result.ok) {
                setRequeueErrorMessage(result.message);
                setRequeueErrorOpen(true);
            }
        } finally {
            requeueRunningRef.current = false;
            setRequeuePending(false);
        }
    };

    const handleNewBo3RequestOrConfirm = () => {
        if (!rematchRequest) {
            sendLobbyMessage(['requestRematch', RematchMode.NewBo3]);
        } else if (rematchRequest.mode === RematchMode.NewBo3 && !isRequestInitiator) {
            sendLobbyMessage(['rematch']);
        }
    };

    const isTimeoutResult =
        setEndResult?.endedReason === Bo3SetEndedReason.OnePlayerLobbyTimeout ||
        setEndResult?.endedReason === Bo3SetEndedReason.BothPlayersLobbyTimeout;

    let newBo3ButtonText = 'Rematch Best-of-Three';
    let newBo3ButtonDisabled = isTimeoutResult;
    if (rematchRequest) {
        if (rematchRequest.mode !== RematchMode.NewBo3) {
            newBo3ButtonDisabled = true;
            newBo3ButtonText = 'Disabled';
        } else if (isRequestInitiator) {
            newBo3ButtonText = 'Waiting for confirmation...';
            newBo3ButtonDisabled = true;
        } else {
            newBo3ButtonText = 'Confirm New Best-of-Three';
        }
    }

    const isMaintenanceMode = process.env.NEXT_PUBLIC_DISABLE_CREATE_GAMES === 'true';

    const handleRequeueErrorClose = () => {
        setRequeueErrorOpen(false);
        setRequeueErrorMessage('');
        resetStates();
        router.push('/');
    };

    return (
        <>
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
            <div className="w-full max-w-md rounded-xl border border-border bg-background px-8 py-6 shadow-xl">
                <h2 className="mb-2 text-center text-xl font-semibold text-foreground">
                    Best-of-Three Ended
                </h2>
                <p className="mb-4 text-center text-sm font-medium text-amber-400">
                    {endResultDescription}
                </p>

                <hr className="mb-3 border-border/60" />

                <h3 className="mb-2 text-sm font-semibold text-foreground">Score Summary</h3>
                <div className="mb-3 overflow-hidden rounded-md border border-border/60 bg-background/40">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border/60">
                                <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    Player
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    Wins
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.keys(winsPerPlayer).map((playerId) => (
                                <tr key={playerId} className="border-b border-border/40 last:border-b-0">
                                    <td className="px-3 py-2 text-sm font-semibold text-foreground">
                                        {getPlayerName(playerId)}
                                        {playerId === connectedPlayer && ' (You)'}
                                    </td>
                                    <td className="px-3 py-2 text-center text-sm text-foreground">
                                        {winsPerPlayer[playerId] || 0}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <hr className="mb-3 mt-2 border-border/60" />

                <h3 className="mb-3 text-sm font-semibold text-foreground">Next Steps</h3>
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <AppButton variant="danger" onClick={handleReturnHome} disabled={requeuePending}>
                            Return Home
                        </AppButton>
                        <p className="text-xs text-muted-foreground">
                            Leave the lobby and go back home.
                        </p>
                    </div>

                    {isQuickMatch && (
                        <div className="flex items-center gap-3">
                            <AppButton
                                variant="primary"
                                onClick={() => void handleRequeue()}
                                disabled={requeueDisabled || requeuePending}
                            >
                                {requeuePending ? 'Queueing…' : 'Requeue'}
                            </AppButton>
                            <p className="text-xs text-muted-foreground">
                                Enter matchmaking again
                                {requeueDisabled ? ' (disabled due to timeout)' : ''}.
                            </p>
                        </div>
                    )}

                    {!isQuickMatch && !isMaintenanceMode && (
                        <div className="flex items-center gap-3">
                            <AppButton
                                variant="primary"
                                onClick={handleNewBo3RequestOrConfirm}
                                disabled={newBo3ButtonDisabled || requeuePending}
                            >
                                {newBo3ButtonText}
                            </AppButton>
                            <p className="text-xs text-muted-foreground">
                                Start another best-of-three set with your opponent.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
        <ErrorModal
            open={requeueErrorOpen}
            onClose={handleRequeueErrorClose}
            title="Could not re-enter the queue"
            errors={requeueErrorMessage}
        />
        </>
    );
};

export default LobbyConcededPopup;

