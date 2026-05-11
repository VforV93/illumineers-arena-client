'use client';

import { usePlayerTimer } from '@/app/_hooks/usePlayerTimer';
import type { CSSProperties } from 'react';

/** Must match `@keyframes timer-pulse-text` in `globals.css` (same as `.animate-timer-pulse-text`). */
const TIMER_TEXT_PULSE_ANIMATION = 'timer-pulse-text 1.5s ease-in-out infinite';

export function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/** Matches active player timer styling in the sidebar (`Typography` + `playerTimerSx`). */
export function getPlayerTimerDisplayStyle(isWarning: boolean, isDanger: boolean): CSSProperties {
    return {
        fontFamily: 'monospace',
        fontWeight: 'bold',
        fontSize: '0.875rem',
        color: isWarning ? 'rgba(220, 185, 0, 1)' : isDanger ? 'rgba(255, 0, 0, 1)' : '#10b981',
        ...(isWarning && { animation: TIMER_TEXT_PULSE_ANIMATION }),
        ...(isDanger && { animation: TIMER_TEXT_PULSE_ANIMATION }),
    };
}


interface PlayerTimerBadgeProps {
    timeRemaining: number | undefined;
    timeRemainingStatus?: string;
    isPaused?: boolean;
    className?: string;
}

export function PlayerTimerBadge({ timeRemaining, timeRemainingStatus, isPaused, className }: PlayerTimerBadgeProps) {
    const { countdown, isWarning, isDanger } = usePlayerTimer(timeRemaining ?? 0, timeRemainingStatus, isPaused);

    if (countdown === undefined) return null;

    return (
        <span className={className} style={getPlayerTimerDisplayStyle(isWarning, isDanger)}>
            {formatTime(countdown)}
        </span>
    );
}
