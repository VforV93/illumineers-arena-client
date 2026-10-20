// contexts/GameContext.tsx
 
'use client';
import React, {
    createContext,
    useContext,
    useState,
    ReactNode,
    useEffect,
    useRef,
    useMemo,
    useCallback,
} from 'react';
import io, { Socket } from 'socket.io-client';
import { useUser } from './User.context';
import { useSearchParams } from 'next/navigation';
import { usePopup } from './Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { isAuthenticatedSession } from '@/lib/auth';
import { useQueryClient } from '@tanstack/react-query';
import { useDistributionPrompt, IDistributionPromptData } from '@/app/_hooks/useDistributionPrompt';
import { useSpectateGameMutation } from '@/app/_hooks/queries/useSpectateGameMutation';
import { useSoundHandler } from '../_hooks/useSoundHandler';
import type { IRankingUpdateSnapshot } from '@/app/_constants/rankingTypes';
import { GAME_QUERY_KEYS, RANKING_QUERY_KEYS, WALLET_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { DEFAULT_CARDBACK_STORAGE_KEY } from '@/app/_constants/defaultCardback';
import { GamesToWinMode } from '@/app/_constants/constants';
import type { ISnapshotData } from '@/app/_constants/undoTypes';

/** Application-level RTT probe (paired with GameServer `clientLatencyPing` ack). */
const CLIENT_LATENCY_PING_EVENT = 'clientLatencyPing';
const LATENCY_PROBE_INTERVAL_MS = 5_000;
const LATENCY_ACK_TIMEOUT_MS = 5_000;

/** `connecting` = opening a new Socket.IO client (first load or intentional replace). Not transport auto-reconnect. */
export type ConnectionStatus = 'connected' | 'connecting' | 'reconnecting' | 'disconnected';

interface IGameContextType {
    gameState: any;
    lobbyState: any;
    bugReportState: any;
    sendMessage: (message: string, args?: any[]) => void;
    sendGameMessage: (args: any[]) => void;
    getOpponent: (player: string) => string;
    connectedPlayer: string;
    sendLobbyMessage: (args: any[]) => void;
    resetStates: () => void;
    getConnectedPlayerPrompt: () => any;
    updateDistributionPrompt: (uuid: string, amount: number) => void;
    distributionPromptData: IDistributionPromptData | null;
    isSpectator: boolean;
    lastQueueHeartbeat: number;
    createNewSocket: (abortSignal?: AbortSignal) => Promise<Socket | undefined>;
    freeChatRequestPending: boolean;
    setFreeChatRequestPending: (pending: boolean) => void;
    freeChatRequestSent: boolean;
    setFreeChatRequestSent: (sent: boolean) => void;
    freeChatEnabled: boolean;
    rankingUpdate: IRankingUpdateSnapshot | null;
    connectionStatus: ConnectionStatus;
    latencyMs: number | null;
    /** Whether the game server has undo enabled for this game. */
    undoEnabled: boolean;
    /** Snapshot availability data for the connected player; null when undo is disabled. */
    snapshotData: ISnapshotData | null;
}

export const GameContext = createContext<IGameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
    const [gameState, setGameState] = useState<any>(null);
    const lastGameIdRef = useRef<string | null>(null);
    const [lobbyState, setLobbyState] = useState<any>(null);
    const [bugReportState, setBugReportState] = useState<any>(null);
    const [socket, setSocket] = useState<Socket | undefined>(undefined);
    const [lastQueueHeartbeat, setLastQueueHeartbeat] = useState(() => Date.now());
    const [connectedPlayer, setConnectedPlayer] = useState<string>('');
    const { openPopup, clearPopups, prunePromptStatePopups } = usePopup();
    const { user } = useUser();
    const [isSpectator, setIsSpectator] = useState<boolean>(false);
    const [freeChatRequestPending, setFreeChatRequestPending] = useState<boolean>(false);
    const [freeChatRequestSent, setFreeChatRequestSent] = useState<boolean>(false);
    const [rankingUpdate, setRankingUpdate] = useState<IRankingUpdateSnapshot | null>(null);
    const lastOpponentMsgDateRef = useRef<string | undefined>(undefined);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
    const [latencyMs, setLatencyMs] = useState<number | null>(null);
    // Tracks whether a gamestate has ever been delivered on the current socket.
    // Used to decide whether a connection_error should navigate home (pre-game)
    // or flip to 'reconnecting' (mid-game).
    const hasReceivedGameStateRef = useRef<boolean>(false);
    // Replacing the socket calls disconnect on the previous instance synchronously
    // ('io client disconnect'), which would otherwise overwrite the 'reconnecting'
    // status set for the new connection attempt.
    const suppressIoClientDisconnectStatusRef = useRef(false);
    // `io()` reuses the Manager per URL; `newSocket.io.on(...)` must be paired with
    // `off` on each socket recreation and on provider teardown.
    const managerReconnectionListenersCleanupRef = useRef<(() => void) | null>(null);
    const searchParams = useSearchParams();
    const router = useRouter();
    const { distributionPromptData, setDistributionPrompt, clearDistributionPrompt, initDistributionPrompt } = useDistributionPrompt();
    const { data: session, status } = useSession();

    const queryClient = useQueryClient();
    const { mutateAsync: registerSpectatorSession } = useSpectateGameMutation();

    const { playSound, playIncomingMessageSound, playYourTurnSound } = useSoundHandler();

    // Extract lobbyId to track when it changes (triggers socket recreation)
    const lobbyId = useMemo(() => searchParams.get('lobbyId'), [searchParams]);
    const spectatorGameId = useMemo(() => searchParams.get('gameId'), [searchParams]);

    const resetStates = useCallback(() => {
        setLobbyState(null);
        setGameState(null);
        setFreeChatRequestPending(false);
        setFreeChatRequestSent(false);
        setRankingUpdate(null);
    }, []);

    const createNewSocket = async (abortSignal?: AbortSignal): Promise<Socket | undefined> => {
        // Only proceed when session is loaded (either authenticated or unauthenticated)
        if (status === 'loading') {
            return undefined;
        }

        // For production, wait for JWT token if user is authenticated
        if (
            process.env.NODE_ENV !== 'development' &&
            (status === 'authenticated' || user?.authenticated) && !session?.jwtToken
        ) {
            return undefined;
        }

        const lobbyIdFromParams = searchParams.get('lobbyId');
        const gameIdFromParams = searchParams.get('gameId');
        const effectiveLobbyId = lobbyIdFromParams ?? gameIdFromParams;
        const connectedPlayerId = user?.id || '';
        if (!connectedPlayerId) return undefined;

        setConnectedPlayer(connectedPlayerId);
        clearPopups();
        const spectatorParam = searchParams.get('spectator');
        const isSpectatorMode = spectatorParam === 'true';
        setIsSpectator(isSpectatorMode);
        const token = isAuthenticatedSession(session) ? session.jwtToken : undefined;

        // Spectators are removed from the server lobby map on disconnect. Re-register over HTTP
        // before opening the socket so refresh and reconnect work.
        if (isSpectatorMode) {
            if (!gameIdFromParams) {
                console.warn('GameProvider: Spectator mode requires a gameId query parameter.');
                return undefined;
            }
            try {
                await registerSpectatorSession({
                    gameId: gameIdFromParams,
                    signal: abortSignal,
                });
                if (abortSignal?.aborted) {
                    return undefined;
                }
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') {
                    return undefined;
                }
                console.error('spectate-game request failed:', err);
                router.push('/');
                return undefined;
            }
        }
        // Build Socket.IO base URL and path to work with or without /game-api prefix
        // const baseUrl = process.env.NEXT_PUBLIC_ROOT_URL?.replace(/\/game-api$/, '') || '';
        // const socketPath = process.env.NEXT_PUBLIC_ROOT_URL?.includes('/game-api') ? '/game-api/ws' : '/ws';
        setConnectionStatus('connecting');
        setLatencyMs(null);
        const newSocket = io(`${process.env.NEXT_PUBLIC_ROOT_URL}`, {
            path: '/ws',
            // No user object here: the server derives identity from the JWT in `auth` only.
            query: {
                lobby: JSON.stringify({ lobbyId: effectiveLobbyId ? effectiveLobbyId : null }),
                spectator: isSpectatorMode ? 'true' : 'false'
            },
            auth: token ? { token } : undefined,
        });

        // ── Connection lifecycle tracking ────────────────────────────────────
        // Reset the gamestate-received flag for this new socket instance.
        hasReceivedGameStateRef.current = false;

        newSocket.on('connect', () => {
            setConnectionStatus('connected');

            // Ask the server for a fresh gamestate on every connect. Covers both the initial
            // connection (idempotent — server also pushes on connect) and Manager auto-reconnect
            // after a transport drop, where any push the client missed mid-drop would otherwise
            // leave the UI on a stale prompt.
            if (hasReceivedGameStateRef.current) {
                newSocket.emit('game', 'requestGameState');
            }

            const probe = () => {
                if (!newSocket.connected) {
                    return;
                }
                const start = Date.now();
                newSocket
                    .timeout(LATENCY_ACK_TIMEOUT_MS)
                    .emit(CLIENT_LATENCY_PING_EVENT, (err: Error | null) => {
                        if (err) {
                            return;
                        }
                        setLatencyMs(Date.now() - start);
                    });
            };

            probe();
            const intervalId = globalThis.setInterval(probe, LATENCY_PROBE_INTERVAL_MS);
            newSocket.once('disconnect', () => {
                globalThis.clearInterval(intervalId);
            });
        });

        newSocket.on('disconnect', (reason: string) => {
            if (
                reason === 'io client disconnect' &&
                suppressIoClientDisconnectStatusRef.current
            ) {
                return;
            }
            if (reason === 'io client disconnect' || reason === 'io server disconnect') {
                // Intentional disconnect or server-killed — Socket.IO will NOT auto-retry.
                setConnectionStatus('disconnected');
            } else {
                // Transport-level disconnect ('transport close', 'transport error', etc.)
                // Socket.IO WILL auto-retry in these cases.
                setConnectionStatus('reconnecting');
            }
        });

        // Manager is shared across `io()` calls for the same URL — remove the previous
        // generation's handlers before registering ours.
        managerReconnectionListenersCleanupRef.current?.();
        managerReconnectionListenersCleanupRef.current = null;

        const onManagerReconnectAttempt = () => {
            setConnectionStatus('reconnecting');
        };
        const onManagerReconnect = () => {
            setConnectionStatus('connected');
        };
        newSocket.io.on('reconnect_attempt', onManagerReconnectAttempt);
        newSocket.io.on('reconnect', onManagerReconnect);

        managerReconnectionListenersCleanupRef.current = () => {
            newSocket.io.off('reconnect_attempt', onManagerReconnectAttempt);
            newSocket.io.off('reconnect', onManagerReconnect);
        };

        const cardSelectableZones = (gamestate: any) => {
            const playerState = gamestate.players[connectedPlayerId];
            const zones = [];
            for (const zoneName in playerState?.cardPiles) {
                if (playerState.cardPiles[zoneName].some((card: any) => card.selectable)) {
                    zones.push(zoneName);
                }
            }
            return zones
        }

        const handleGameStatePopups = (gameState: any) => {
            if (!connectedPlayerId || isSpectatorMode) return;
            if (gameState.players?.[connectedPlayerId]?.promptState) {
                const promptState = gameState.players?.[connectedPlayerId].promptState;

                if (promptState.playerIsNewlyActive) {
                    playYourTurnSound();
                }

                const { buttons, menuTitle, promptTitle, promptUuid, selectCardMode, promptType, dropdownListOptions, perCardButtons, displayCards, gameObject } = promptState;
                prunePromptStatePopups(promptUuid);
                if (promptType === 'actionWindow') return;
                else if (promptType === 'distributeAmongTargets') {
                    initDistributionPrompt(promptState.distributeAmongTargets)
                    return;
                }
                else if (promptType === 'displayCards') {
                    const cards = displayCards.map((card: any) => {
                        return {
                            ...card,
                            uuid: card.cardUuid,
                        };
                    });
                    return openPopup('select', {
                        uuid: promptUuid,
                        title: promptTitle,
                        description: menuTitle,
                        cards: cards,
                        perCardButtons: perCardButtons,
                        buttons: buttons,
                        source: PopupSource.PromptState
                    });
                }
                else if (promptType === 'orderCards') {
                    const cards = displayCards.map((card: any) => ({ ...card, uuid: card.cardUuid }));
                    return openPopup('orderCards', {
                        uuid: promptUuid,
                        title: promptTitle,
                        description: menuTitle,
                        cards,
                        source: PopupSource.PromptState,
                    });
                }
                else if (promptType === 'bag') {
                    return openPopup('bag', {
                        uuid: promptUuid,
                        title: menuTitle,
                        buttons,
                        source: PopupSource.PromptState
                    });
                }
                else if (promptType === 'chooseModal' || promptType === 'UndoConfirmation') {
                    return openPopup('chooseModal', {
                        uuid: promptUuid,
                        title: menuTitle,
                        description: promptTitle,
                        gameObject,
                        buttons,
                        source: PopupSource.PromptState
                    });
                }
                else if (promptType === 'rollDice') {
                    const diceRollState = promptState.diceRollState;
                    return openPopup('diceRoll', {
                        uuid: promptUuid,
                        title: menuTitle || 'Roll for First Player',
                        myRoll: diceRollState?.myRoll ?? null,
                        opponentRoll: diceRollState?.opponentRoll ?? null,
                        isTie: diceRollState?.isTie ?? false,
                        hasRolled: diceRollState?.hasRolled ?? false,
                        rollButton: buttons && buttons.length > 0 ? buttons[0] : null,
                        source: PopupSource.PromptState
                    });
                }
                else if (dropdownListOptions.length > 0 && menuTitle && promptUuid && !selectCardMode) {
                    return openPopup('dropdown', {
                        uuid: promptUuid,
                        title: promptTitle,
                        description: menuTitle,
                        options: dropdownListOptions,
                        source: PopupSource.PromptState
                    });
                }
            }
            const cardSelectionZones = cardSelectableZones(gameState);
            if (cardSelectionZones.length === 1) {
                const { buttons, menuTitle } = gameState.players[connectedPlayerId].promptState;
                switch (cardSelectionZones[0]) {
                    // case 'resources':
                    //     openPopup('pile', {
                    //         uuid: `${connectedPlayerId}-resources`,
                    //         title: 'Your Resources',
                    //         subtitle: menuTitle,
                    //         cards: gameState?.players[connectedPlayerId]?.cardPiles['resources'],
                    //         source: PopupSource.PromptState,
                    //         buttons: buttons,
                    //         cardback: user?.preferences?.cardback || '1'
                    //     });
                    //     break;
                    case 'discard':
                        openPopup('pile', {
                            uuid: `${connectedPlayerId}-discard`,
                            title: 'Your Discard',
                            subtitle: menuTitle,
                            cards: gameState?.players[connectedPlayerId]?.cardPiles['discard'],
                            source: PopupSource.PromptState,
                            buttons: buttons,
                            cardback: user?.preferences?.cardback || DEFAULT_CARDBACK_STORAGE_KEY
                        });
                        break;
                }
            }
        };

        newSocket.on('connection_error', (error: unknown) => {
            console.error('Error joining lobby:', error);
            // If a gamestate has already been received, the user is mid-game.
            // Flip to reconnecting rather than navigating away — Socket.IO will
            // attempt automatic reconnection.
            if (hasReceivedGameStateRef.current) {
                setConnectionStatus('reconnecting');
            } else {
                router.push('/');
            }
        });

        newSocket.on('matchmakingFailed', (reason: string) => {
            if (reason === 'Opponent declined') {
                console.info('Opponent declined match, requeueing');
            } else {
                console.error('Matchmaking failed with error, requeueing:', reason);
            }
            resetStates();
        });

        newSocket.on('inactiveDisconnect', () => {
            // Timer expired — keep the socket alive so the player can still see
            // the board and receive the final game state. The backend will add
            // an alert message to the game state chat and set claimVictoryAvailable.
            console.warn('Your turn timer has expired. The opponent may claim victory.');
        });

        newSocket.on('gamestate', (gameState: any) => {
            // Mark that we've received a gamestate on this socket — used by
            // connection_error handling to decide between navigate-home and
            // show-reconnecting.
            hasReceivedGameStateRef.current = true;
            if (isSpectatorMode) {
                setConnectedPlayer(Object.keys(gameState.players)[0])
            }
            if (gameState?.id && gameState.id !== lastGameIdRef.current) {
                clearPopups();
                lastGameIdRef.current = gameState.id;
            }
            setGameState(gameState);
            if (process.env.NODE_ENV === 'development') {
                const byteSize = new TextEncoder().encode(JSON.stringify(gameState)).length;
                console.log(`Game state received (${byteSize} bytes):`, gameState);
            }
            handleGameStatePopups(gameState);
        });

        newSocket.on('lobbystate', (data: any) => {
            setLobbyState(data);
            if (data.rankingUpdate) {
                setRankingUpdate((prev) => prev ?? (data.rankingUpdate as IRankingUpdateSnapshot));
            }
            if (process.env.NODE_ENV === 'development') {
                console.log('Lobby state received:', data);
            }
        })

        newSocket.on('queueHeartbeat', (timestamp) => {
            setLastQueueHeartbeat(timestamp);
        });

        newSocket.on('bugReportResult', (result: any) => {
            setBugReportState(result);
        })

        newSocket.on('freeChatRequest', () => {
            setFreeChatRequestPending(true);
            playIncomingMessageSound();
        });

        newSocket.on('freeChatResponse', () => {
            setFreeChatRequestSent(false);
            setFreeChatRequestPending(false);
        });

        newSocket.on('rankingUpdate', (data: IRankingUpdateSnapshot) => {
            setRankingUpdate(data);
            queryClient.invalidateQueries({ queryKey: RANKING_QUERY_KEYS.ALL });
            queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.ALL });
        });

        if (socket) {
            suppressIoClientDisconnectStatusRef.current = true;
            try {
                socket.disconnect();
            } finally {
                suppressIoClientDisconnectStatusRef.current = false;
            }
        }

        setSocket(newSocket);

        return newSocket;
    };

    useEffect(() => {
        // Defer connecting so createNewSocket’s setStates run after commit (rules-of-hooks purity).
        let socketForCleanup: Socket | undefined;
        let cancelled = false;
        const abortController = new AbortController();
        queueMicrotask(() => {
            void (async () => {
                if (cancelled) {
                    return;
                }
                const socket = await createNewSocket(abortController.signal);
                if (cancelled) {
                    socket?.disconnect();
                    return;
                }
                socketForCleanup = socket;
            })();
        });

        return () => {
            cancelled = true;
            abortController.abort();
            managerReconnectionListenersCleanupRef.current?.();
            managerReconnectionListenersCleanupRef.current = null;
            socketForCleanup?.disconnect();
        };
        // Only depend on values that should trigger socket recreation:
        // - user?.id: when user logs in/out
        // - status: when auth status changes
        // - session?.jwtToken: when auth token changes
        // - lobbyId: when joining a different lobby
        // - spectatorGameId: when spectating a different game (gameId query param)
        // Note: popup functions (openPopup, clearPopups, prunePromptStatePopups) are stable
        // and don't need to be dependencies - they're used inside createNewSocket but don't
        // require socket recreation when they change
        // eslint-disable-next-line react-hooks/exhaustive-deps -- socket setup mirrors prior pattern; listing createNewSocket would reconnect every render
    }, [user?.id, status, session?.jwtToken, lobbyId, spectatorGameId]);

    // When the match ends, write hasActiveGame=false directly into the React
    // Query cache so the homepage "Continue Game" pill clears immediately —
    // even if the user clicks Return Home before the next /active-game poll
    // or invalidation refetch resolves. For Bo3 the match isn't finished
    // until the set is decided (setEndResult is set); a Bo3 game ending
    // mid-set is NOT a match end and must keep the pill visible.
    //
    // Skip for spectators: their /active-game status is tied to their own
    // play state (or lack thereof), not the game they're watching. Mutating
    // the cache based on a spectated match would falsely hide the pill for
    // a player who is also spectating in another tab on the same account.
    //
    // Require lobbyState to be present: on reconnect mid-Bo3, the gamestate
    // event (with winners on the just-finished game) can arrive before the
    // lobbystate event. Without lobbyState, isBo3 would default to false and
    // we'd prematurely flip the cache to hasActiveGame=false even though the
    // set is still in progress. Waiting for lobbyState ensures the Bo3
    // discriminator is reliable.
    const hasWinners = !!gameState?.winners?.length;
    const hasLobbyState = !!lobbyState?.winHistory;
    const isBo3 = lobbyState?.winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const bo3SetComplete = !!lobbyState?.winHistory?.setEndResult;
    const matchFinished =
        !isSpectator && hasLobbyState && hasWinners && (!isBo3 || bo3SetComplete);
    useEffect(() => {
        if (matchFinished) {
            queryClient.setQueryData(GAME_QUERY_KEYS.ACTIVE_GAME, { hasActiveGame: false });
        }
    }, [matchFinished, queryClient]);

    const sendMessage = (message: string, args: any[] = []) => {
        socket?.emit(message, ...args);
    };

    const sendGameMessage = (args: any[]) => {
        // Once the game has a winner the board is frozen — don't send any more
        // gameplay commands (chat is sent via a separate channel). The server
        // also rejects these, but blocking here avoids spurious optimistic
        // sounds and matches what the user sees on the closed popup.
        if (gameState?.winners?.length) {
            return;
        }

        // Drop gameplay commands while the transport isn't up. Use socket.connected, not
        // connectionStatus: after a transport drop the socket is disconnected immediately but
        // React state may still read 'connected' until the disconnect handler runs. Socket.IO's
        // offline buffer would otherwise send buffered emits after reconnect with their original
        // prompt UUID — by then the server-side prompt may have rotated, causing a Contract
        // assertion and the client UI to stay stuck on a stale prompt.
        if (!socket?.connected) {
            return;
        }

        if (args[0] === 'statefulPromptResults') {
            args = [args[0], distributionPromptData, args[2]]
            clearDistributionPrompt();
        }

        const typeOfMessage = args[0];
        // We let the sound handler decide if this is a valid sound action
        try {
            playSound(typeOfMessage);
        } catch (error) {
            console.warn('Error playing sound:', error);
        }

        socket?.emit('game', ...args);
    };

    const sendLobbyMessage = (args: any[]) => {
        socket?.emit('lobby', ...args);
    }

    const getOpponent = (player: string) => {
        if (!gameState) return '';
        const playerNames = Object.keys(gameState.players);
        return playerNames.find((name) => name !== player) || '';
    };

    const getConnectedPlayerPrompt = () => {
        if (!gameState) return '';
        return gameState.players[connectedPlayer]?.promptState;
    }

    const updateDistributionPrompt = (uuid: string, amount: number) => {
        const promptData = gameState.players[connectedPlayer]?.promptState?.distributeAmongTargets;
        setDistributionPrompt(uuid, amount, promptData);
    };

    const freeChatEnabled = lobbyState?.freeChatEnabled ?? false;

    const undoEnabled: boolean = gameState?.undoEnabled ?? false;
    const snapshotData: ISnapshotData | null =
        gameState?.players?.[connectedPlayer]?.snapshotData ?? null;

    return (
        <GameContext.Provider
            value={{
                gameState,
                lobbyState,
                bugReportState,
                sendGameMessage,
                sendMessage,
                connectedPlayer,
                getOpponent,
                sendLobbyMessage,
                resetStates,
                getConnectedPlayerPrompt,
                updateDistributionPrompt,
                distributionPromptData,
                isSpectator,
                lastQueueHeartbeat,
                createNewSocket,
                freeChatRequestPending,
                setFreeChatRequestPending,
                freeChatRequestSent,
                setFreeChatRequestSent,
                freeChatEnabled,
                rankingUpdate,
                connectionStatus,
                latencyMs,
                undoEnabled,
                snapshotData,
            }}
        >
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};  