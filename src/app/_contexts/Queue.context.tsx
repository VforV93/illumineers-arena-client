'use client';
import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
    useCallback,
    ReactNode,
} from 'react';
import io, { Socket } from 'socket.io-client';
import { useUser } from './User.context';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { isAuthenticatedSession } from '@/lib/auth';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import MatchFoundOverlay from '@/app/_components/Queue/MatchFoundOverlay';
import { useQueryClient } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { MATCHMAKING_ROUTES } from '@/app/_constants/matchmakingRoutes';

const SESSION_KEY_IN_QUEUE = 'backgroundQueue';
const SESSION_KEY_START_TIME = 'backgroundQueueStartTime';
const DECLINE_COOLDOWN_KEY = 'queueDeclineTime';
const DECLINE_COOLDOWN_SECONDS = 15;
/** Safety-net timeout: leave queue if no gamestate arrives within this many
 *  seconds after the player has accepted a match. */
const POST_ACCEPT_TIMEOUT_SECONDS = 30;

// Pages where GameProvider manages the socket — queue socket must not compete
const GAME_PROVIDER_PAGES = ['/GameBoard', '/lobby', ...MATCHMAKING_ROUTES];

interface IQueueContextType {
    isInBackgroundQueue: boolean;
    queueStartTime: number | null;
    matchData: { users: ILobbyUserProps[]; matchingCountdownText: string } | null;
    matchAccepted: boolean;
    declineCooldownRemaining: number;
    enterBackgroundQueue: () => void;
    leaveBackgroundQueue: () => void;
    acceptMatch: () => void;
    recordDecline: () => void;
}

const QueueContext = createContext<IQueueContextType | undefined>(undefined);

export const QueueProvider = ({ children }: { children: ReactNode }) => {
    const [isInBackgroundQueue, setIsInBackgroundQueue] = useState(false);
    const [queueStartTime, setQueueStartTime] = useState<number | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [matchData, setMatchData] = useState<any>(null);
    const [matchAccepted, setMatchAccepted] = useState(false);
    const [declineCooldownRemaining, setDeclineCooldownRemaining] = useState(0);
    const socketRef = useRef<Socket | null>(null);
    /** Last time we received `queueHeartbeat` — never reset on reconnect; used for 15s abandon. */
    const lastQueueHeartbeatAtRef = useRef<number>(0);
    /** Last connect or queue heartbeat — used for 5s stale-socket reconnect (resets on `connect`). */
    const lastConnectionLivenessAtRef = useRef<number>(0);
    const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const reconnectingRef = useRef(false);
    /** Always points at the latest `createQueueSocket` for reconnect timeouts. */
    const createQueueSocketRef = useRef<() => void>(() => {});
    // Mirror of matchData so the interval callback below can see it without a
    // stale closure. The queue heartbeat watcher must pause while a match is
    // being shown because the server stops sending queueHeartbeat once the
    // player has been pulled into a lobby.
    const matchDataRef = useRef<unknown>(null);
    /** Prevents double `matchmakingAccept` when auto-accept and click run together. */
    const matchAcceptSentRef = useRef(false);
    /** Timestamp when the player accepted a match — used for the post-accept safety timeout. */
    const matchAcceptedAtRef = useRef<number | null>(null);

    useEffect(() => {
        matchDataRef.current = matchData;
    }, [matchData]);

    useEffect(() => {
        if (!matchData) {
            matchAcceptSentRef.current = false;
            matchAcceptedAtRef.current = null;
        }
    }, [matchData]);

    useEffect(() => {
        matchAcceptedAtRef.current = matchAccepted ? Date.now() : null;
    }, [matchAccepted]);

    const { user } = useUser();
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const router = useRouter();
    const queryClient = useQueryClient();

    const invalidateActiveGameQuery = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: GAME_QUERY_KEYS.ACTIVE_GAME });
    }, [queryClient]);

    // ── Helpers ───────────────────────────────────────────────────────────

    const clearTimers = useCallback(() => {
        if (heartbeatTimerRef.current) {
            clearInterval(heartbeatTimerRef.current);
            heartbeatTimerRef.current = null;
        }
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        reconnectingRef.current = false;
    }, []);

    const resetQueueState = useCallback(() => {
        setIsInBackgroundQueue(false);
        setQueueStartTime(null);
        setMatchData(null);
        setMatchAccepted(false);
        sessionStorage.removeItem(SESSION_KEY_IN_QUEUE);
        sessionStorage.removeItem(SESSION_KEY_START_TIME);
    }, []);

    /** Intentional leave — tells the server the player wants out. */
    const disconnectSocketWithLeave = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.emit('manualDisconnect');
            socketRef.current.disconnect();
            socketRef.current = null;
        }
        clearTimers();
    }, [clearTimers]);

    /**
     * Silent disconnect — does NOT send manualDisconnect so the server
     * treats it as an unintentional drop and gives a grace period for
     * the GameProvider socket to reconnect.
     */
    const disconnectSocketSilently = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }
        clearTimers();
    }, [clearTimers]);

    // ── Decline cooldown ─────────────────────────────────────────────────

    const recordDecline = useCallback(() => {
        sessionStorage.setItem(DECLINE_COOLDOWN_KEY, String(Date.now()));
    }, []);

    useEffect(() => {
        const check = () => {
            const raw = sessionStorage.getItem(DECLINE_COOLDOWN_KEY);
            if (!raw) {
                setDeclineCooldownRemaining(0);
                return;
            }
            const remaining = DECLINE_COOLDOWN_SECONDS - Math.floor((Date.now() - Number(raw)) / 1000);
            if (remaining <= 0) {
                sessionStorage.removeItem(DECLINE_COOLDOWN_KEY);
                setDeclineCooldownRemaining(0);
            } else {
                setDeclineCooldownRemaining(remaining);
            }
        };
        check();
        const id = setInterval(check, 1000);
        return () => clearInterval(id);
    }, []);

    // ── Socket creation ──────────────────────────────────────────────────

    const createQueueSocket = useCallback(() => {
        if (status === 'loading') return;

        if (
            process.env.NODE_ENV !== 'development' &&
            (status === 'authenticated' || user?.authenticated) &&
            !session?.jwtToken
        ) {
            return;
        }

        const connectedPlayerId = user?.id || '';
        if (!connectedPlayerId) return;

        const token = isAuthenticatedSession(session) ? session.jwtToken : undefined;

        const newSocket = io(`${process.env.NEXT_PUBLIC_ROOT_URL}`, {
            path: '/ws',
            query: {
                user: JSON.stringify(user),
                lobby: JSON.stringify({ lobbyId: null }),
                spectator: 'false',
            },
            auth: token ? { token } : undefined,
        });

        newSocket.on('queueHeartbeat', () => {
            const now = Date.now();
            lastQueueHeartbeatAtRef.current = now;
            lastConnectionLivenessAtRef.current = now;
        });

        newSocket.on('connect', () => {
            lastConnectionLivenessAtRef.current = Date.now();
        });

        newSocket.on('lobbystate', (lobbyState: { users: ILobbyUserProps[]; matchingCountdownText: string }) => {
            setMatchData(lobbyState);
        });

        newSocket.on('gamestate', () => {
            // Game started while overlay was showing — go straight to the board.
            // Silent disconnect so the server gives a grace period for GameProvider.
            disconnectSocketSilently();
            resetQueueState();
            router.push('/GameBoard');
        });

        newSocket.on('matchmakingFailed', () => {
            // Server has already re-queued us (e.g. opponent declined or dropped
            // during countdown). Dismiss the match-found overlay and keep the
            // background socket alive so the next match can be found. Reset the
            // heartbeat anchor so the watcher doesn't immediately fire — the
            // server stops heartbeats while matched, so the value is stale here.
            setMatchData(null);
            setMatchAccepted(false);
            const now = Date.now();
            lastQueueHeartbeatAtRef.current = now;
            lastConnectionLivenessAtRef.current = now;
            // Transient matchmaking lobby may have flipped /active-game to true;
            // without this, ControlHub keeps showing "Continue Game" until stale
            // cache (15s) or the 30s poll refreshes.
            invalidateActiveGameQuery();
        });

        newSocket.on('connection_error', (error: Error) => {
            console.error('Background queue connection error:', error);
            disconnectSocketSilently();
            resetQueueState();
        });

        // Disconnect any previous queue socket (silent — don't tell the server to leave)
        if (socketRef.current) {
            socketRef.current.disconnect();
        }

        socketRef.current = newSocket;

        // ── Heartbeat monitoring ─────────────────────────────────────────
        clearTimers();
        heartbeatTimerRef.current = setInterval(() => {
            // Pause the normal heartbeat watcher during match-found: the
            // server stops sending queueHeartbeat while the player is matched
            // into a lobby, so the watcher would otherwise disconnect+reconnect
            // every few seconds and race with matchmakingFailed delivery.
            //
            // However, once the player has accepted, enforce a safety timeout
            // so a dead server or network partition doesn't trap them behind
            // the full-screen overlay forever.
            if (matchDataRef.current) {
                if (matchAcceptedAtRef.current) {
                    const secondsSinceAccept = Math.floor(
                        (Date.now() - matchAcceptedAtRef.current) / 1000
                    );
                    if (secondsSinceAccept > POST_ACCEPT_TIMEOUT_SECONDS) {
                        console.warn(
                            'Background queue: post-accept timeout —',
                            'no game started within',
                            POST_ACCEPT_TIMEOUT_SECONDS,
                            's'
                        );
                        disconnectSocketWithLeave();
                        resetQueueState();
                        return;
                    }
                }
                // Pre-accept (or still within the post-accept window): keep
                // resetting timestamps so the normal 15 s watcher stays quiet.
                const now = Date.now();
                lastQueueHeartbeatAtRef.current = now;
                lastConnectionLivenessAtRef.current = now;
                return;
            }

            const secondsSinceHeartbeat = Math.floor(
                (Date.now() - lastQueueHeartbeatAtRef.current) / 1000
            );
            const secondsSinceLiveness = Math.floor(
                (Date.now() - lastConnectionLivenessAtRef.current) / 1000
            );

            if (secondsSinceHeartbeat > 15) {
                console.warn('Background queue: connection lost (15 s without heartbeat)');
                disconnectSocketWithLeave();
                resetQueueState();
                return;
            }

            if (secondsSinceLiveness >= 5 && !reconnectingRef.current && socketRef.current) {
                reconnectingRef.current = true;
                socketRef.current.disconnect();
                if (reconnectTimeoutRef.current) {
                    clearTimeout(reconnectTimeoutRef.current);
                }
                reconnectTimeoutRef.current = setTimeout(() => {
                    reconnectTimeoutRef.current = null;
                    reconnectingRef.current = false;
                    if (sessionStorage.getItem(SESSION_KEY_IN_QUEUE) !== 'true') {
                        return;
                    }
                    createQueueSocketRef.current();
                }, 2000);
            }
        }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id, status, session?.jwtToken, invalidateActiveGameQuery]);

    createQueueSocketRef.current = createQueueSocket;

    // ── Public API ───────────────────────────────────────────────────────

    const enterBackgroundQueue = useCallback(() => {
        const now = Date.now();
        setIsInBackgroundQueue(true);
        setQueueStartTime(now);
        setMatchData(null);
        sessionStorage.setItem(SESSION_KEY_IN_QUEUE, 'true');
        sessionStorage.setItem(SESSION_KEY_START_TIME, String(now));
        lastQueueHeartbeatAtRef.current = now;
        lastConnectionLivenessAtRef.current = now;
        createQueueSocket();
    }, [createQueueSocket]);

    const leaveBackgroundQueue = useCallback(() => {
        // Read matchDataRef so we do not depend on `matchData` state — countdown
        // updates would otherwise change this callback every second and churn
        // context consumers that only need stable queue actions.
        if (matchDataRef.current) {
            // Match was found and player is declining — apply cooldown.
            recordDecline();
            invalidateActiveGameQuery();
        }
        disconnectSocketWithLeave();
        resetQueueState();
    }, [disconnectSocketWithLeave, resetQueueState, recordDecline, invalidateActiveGameQuery]);

    const acceptMatch = useCallback(() => {
        if (matchAcceptSentRef.current) return;
        matchAcceptSentRef.current = true;
        // Tell the server this player has accepted. Once both players accept,
        // the server starts the game immediately instead of waiting for the
        // countdown to reach zero. Keep the background socket alive — the
        // server will send 'gamestate' when the game starts (navigates to
        // /GameBoard) or 'matchmakingFailed' if the opponent declines (the
        // server re-queues us automatically).
        socketRef.current?.emit('matchmakingAccept');
        setMatchAccepted(true);
    }, []);

    // ── Auto-cleanup when navigating to GameProvider pages ───────────────

    useEffect(() => {
        if (!GAME_PROVIDER_PAGES.includes(pathname)) return;
        // Always clear queue state on GameProvider routes — not only when a queue
        // socket is still attached. Other handlers (e.g. `gamestate`) may have
        // already nulled `socketRef` without this effect having run, leaving
        // stale sessionStorage that the restore effect would treat as "in queue"
        // after a refresh on a non-game page.
        disconnectSocketSilently();
        resetQueueState();
    }, [pathname, disconnectSocketSilently, resetQueueState]);

    // ── Restore from sessionStorage on mount (page refresh) ──────────────

    useEffect(() => {
        const wasInQueue = sessionStorage.getItem(SESSION_KEY_IN_QUEUE) === 'true';
        const savedStart = sessionStorage.getItem(SESSION_KEY_START_TIME);

        if (wasInQueue && user?.id && !GAME_PROVIDER_PAGES.includes(pathname)) {
            const now = Date.now();
            setIsInBackgroundQueue(true);
            setQueueStartTime(savedStart ? Number(savedStart) : now);
            lastQueueHeartbeatAtRef.current = now;
            lastConnectionLivenessAtRef.current = now;
            createQueueSocket();
        }
    // Run only on mount + when auth resolves
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id, status, session?.jwtToken]);

    // ── Cleanup on unmount ───────────────────────────────────────────────

    useEffect(() => {
        return () => {
            disconnectSocketSilently();
        };
    }, [disconnectSocketSilently]);

    return (
        <QueueContext.Provider
            value={{
                isInBackgroundQueue,
                queueStartTime,
                matchData,
                matchAccepted,
                declineCooldownRemaining,
                enterBackgroundQueue,
                leaveBackgroundQueue,
                acceptMatch,
                recordDecline,
            }}
        >
            {children}
            {matchData && isInBackgroundQueue && (
                <MatchFoundOverlay
                    matchData={matchData}
                    accepted={matchAccepted}
                    onAccept={acceptMatch}
                    onDecline={leaveBackgroundQueue}
                />
            )}
        </QueueContext.Provider>
    );
};

export const useQueue = () => {
    const context = useContext(QueueContext);
    if (!context) {
        throw new Error('useQueue must be used within a QueueProvider');
    }
    return context;
};
