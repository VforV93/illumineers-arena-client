'use client';

import { useCallback, useEffect, useState } from 'react';
import { BACKGROUND_QUEUE_MODE_STORAGE_KEY } from '@/app/_constants/constants';
import {
    BACKGROUND_QUEUE_MODE_SYNC_EVENT,
    getBackgroundQueueModeFromStorage,
    setBackgroundQueueModeInStorage,
} from '@/app/_utils/backgroundQueueModeStorage';

export { getBackgroundQueueModeFromStorage } from '@/app/_utils/backgroundQueueModeStorage';

/**
 * Persists "Keep exploring" (background queue / browse while matchmaking) for Quick and Ranked.
 * All hook instances stay in sync when the value changes in another panel or tab.
 */
export function useBackgroundQueueMode(): [boolean, (next: boolean) => void] {
    const [enabled, setEnabled] = useState<boolean>(getBackgroundQueueModeFromStorage);

    useEffect(() => {
        const syncFromStorage = () => {
            setEnabled(getBackgroundQueueModeFromStorage());
        };
        window.addEventListener(BACKGROUND_QUEUE_MODE_SYNC_EVENT, syncFromStorage);
        const onStorage = (e: StorageEvent) => {
            if (e.key === BACKGROUND_QUEUE_MODE_STORAGE_KEY) {
                syncFromStorage();
            }
        };
        window.addEventListener('storage', onStorage);
        return () => {
            window.removeEventListener(BACKGROUND_QUEUE_MODE_SYNC_EVENT, syncFromStorage);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const setEnabledAndPersist = useCallback((next: boolean) => {
        setEnabled(next);
        setBackgroundQueueModeInStorage(next);
    }, []);

    return [enabled, setEnabledAndPersist];
}
