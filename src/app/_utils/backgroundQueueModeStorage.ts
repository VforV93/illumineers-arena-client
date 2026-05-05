import { BACKGROUND_QUEUE_MODE_STORAGE_KEY } from '@/app/_constants/constants';

/** Same-document sync (storage event only fires for other tabs). */
export const BACKGROUND_QUEUE_MODE_SYNC_EVENT = 'illumineers-background-queue-mode-sync';

function notifyBackgroundQueueModeSync(): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(BACKGROUND_QUEUE_MODE_SYNC_EVENT));
}

function readBackgroundQueueModeFromStorage(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(BACKGROUND_QUEUE_MODE_STORAGE_KEY) === 'true';
}

/** Read persisted preference. Safe for non-React callers (e.g. post-game requeue). */
export function getBackgroundQueueModeFromStorage(): boolean {
    return readBackgroundQueueModeFromStorage();
}

export function setBackgroundQueueModeInStorage(next: boolean): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(BACKGROUND_QUEUE_MODE_STORAGE_KEY, String(next));
    notifyBackgroundQueueModeSync();
}
