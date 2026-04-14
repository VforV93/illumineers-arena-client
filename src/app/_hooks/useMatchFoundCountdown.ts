import { useEffect, useMemo, useRef } from 'react';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';

/** First integer in server countdown copy (e.g. "Starting in 5" → 5). */
function parseMatchingCountdownNumber(countdownText: string | null | undefined): number | null {
    const match = (countdownText ?? '').match(/(\d+)/);
    return match ? parseInt(match[1], 10) : null;
}

interface UseMatchFoundCountdownOptions {
    countdownText: string;
    accepted: boolean;
    /** Invoked once the parsed countdown is ≤ 0 and the user has not accepted yet. */
    onCountdownElapsed: () => void;
}

/**
 * Shared "match found" UX: play the opponent-found sound once, derive the
 * countdown seconds from server text, and auto-accept when the countdown hits zero.
 */
export function useMatchFoundCountdown({
    countdownText,
    accepted,
    onCountdownElapsed,
}: UseMatchFoundCountdownOptions): { countdownNumber: number | null } {
    const { playFoundOpponentSound } = useSoundHandler();
    const hasPlayedSoundRef = useRef(false);

    const countdownNumber = useMemo(
        () => parseMatchingCountdownNumber(countdownText),
        [countdownText]
    );

    useEffect(() => {
        if (!hasPlayedSoundRef.current) {
            playFoundOpponentSound();
            hasPlayedSoundRef.current = true;
        }
    }, [playFoundOpponentSound]);

    useEffect(() => {
        if (!accepted && countdownNumber !== null && countdownNumber <= 0) {
            onCountdownElapsed();
        }
    }, [accepted, countdownNumber, onCountdownElapsed]);

    return { countdownNumber };
}
