import type { IUser } from '@/app/_contexts/UserTypes';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';

/** Prevents overlapping HTTP requeue + duplicate `enterBackgroundQueue` if the UI fires twice. */
let backgroundRequeueAfterGameInFlight = false;

export type QuickMatchRequeueResult =
    | { ok: true }
    | { ok: false; message: string; silent?: boolean };

type LobbyUserDeck = { deck?: unknown[]; deckID?: string };

function isDeckPayload(d: unknown): d is LobbyUserDeck {
    return typeof d === 'object' && d !== null && 'deck' in d && Array.isArray((d as LobbyUserDeck).deck);
}

/**
 * After a quick match ends, re-enter matchmaking. Mirrors {@link QuickGameForm}:
 * when "Browse while queuing" is on, use HTTP enter-queue + background queue
 * socket instead of forcing `/quickGame` (the game socket cannot follow `/`
 * without disconnecting).
 */
export async function runQuickMatchRequeueAfterGame(options: {
    lobbyState: { users?: unknown[]; gameFormat?: LorcanaGameFormat } | null | undefined;
    connectedPlayer: string;
    sendMessage: (message: string) => void;
    resetStates: () => void;
    router: { push: (href: string) => void };
    enterBackgroundQueue: () => void;
    user: IUser | null;
    formatFallback: LorcanaGameFormat;
    gamesToWinFallback: GamesToWinMode;
    winHistoryGamesToWinMode?: GamesToWinMode;
    matchmakingType?: string;
}): Promise<QuickMatchRequeueResult> {
    const {
        lobbyState,
        connectedPlayer,
        sendMessage,
        resetStates,
        router,
        enterBackgroundQueue,
        user,
        formatFallback,
        gamesToWinFallback,
        winHistoryGamesToWinMode,
        matchmakingType,
    } = options;

    const backgroundMode =
        typeof window !== 'undefined' && localStorage.getItem('backgroundQueueMode') === 'true';

    if (!backgroundMode) {
        sendMessage('requeue');
        resetStates();
        router.push('/quickGame');
        return { ok: true };
    }

    const users = lobbyState?.users;
    const myUser = users?.find((u: unknown) => typeof u === 'object' && u !== null && (u as { id: string }).id === connectedPlayer) as
        | { deck?: unknown }
        | undefined;
    const rawDeck = myUser?.deck;

    if (!isDeckPayload(rawDeck) || !rawDeck.deck?.length) {
        sendMessage('requeue');
        resetStates();
        router.push('/quickGame');
        return { ok: true };
    }

    const format = lobbyState?.gameFormat ?? formatFallback;
    const gamesToWinMode = winHistoryGamesToWinMode ?? gamesToWinFallback;

    const deckBody: { deck: unknown[]; deckID?: string } = { deck: rawDeck.deck };
    if (rawDeck.deckID) {
        deckBody.deckID = rawDeck.deckID;
    }

    if (backgroundRequeueAfterGameInFlight) {
        return {
            ok: false,
            message:
                'A background requeue is already in progress. Please wait a moment and try again if you still need a new match.',
        };
    }

    let disconnectedBeforeQueueRequest = false;

    try {
        backgroundRequeueAfterGameInFlight = true;

        sendMessage('manualDisconnect');
        disconnectedBeforeQueueRequest = true;

        // Allow the WebSocket disconnect to reach the server before the HTTP
        // queue-entry request. The two travel over different transports, so
        // without this pause the server may receive the POST first and reject
        // it because the user still appears to be in a game.
        await new Promise((resolve) => setTimeout(resolve, 500));

        const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/enter-queue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user: getUserPayload(user),
                deck: deckBody,
                format,
                gamesToWinMode,
                ...(matchmakingType !== undefined ? { matchmakingType } : {}),
            }),
            credentials: 'include',
        });
        const result = await response.json().catch(() => ({}));

        if (
            response.ok &&
            result &&
            typeof result === 'object' &&
            result.success === false &&
            result.code === 'DECLINE_COOLDOWN'
        ) {
            if (disconnectedBeforeQueueRequest) {
                resetStates();
            }
            router.push('/');
            return { ok: false, message: '', silent: true };
        }

        if (!response.ok) {
            if (disconnectedBeforeQueueRequest) {
                resetStates();
            }
            const msg =
                (result && typeof result.message === 'string' && result.message) ||
                `Could not re-enter the queue. You can try again from Quick Match. If this persists, please report it in the ${TITLE_LOWER} discord.`;
            return { ok: false, message: msg };
        }

        resetStates();
        enterBackgroundQueue();
        router.push('/');
        return { ok: true };
    } catch {
        if (disconnectedBeforeQueueRequest) {
            resetStates();
        }
        return {
            ok: false,
            message: `Could not re-enter the queue (network error). Please try again from Quick Match or report in the ${TITLE_LOWER} discord.`,
        };
    } finally {
        backgroundRequeueAfterGameInFlight = false;
    }
}
