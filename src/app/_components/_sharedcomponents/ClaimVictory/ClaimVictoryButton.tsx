'use client';

import { useEffect, useState } from 'react';

interface ClaimVictoryButtonProps {
    /** Unix ms timestamp when the auto-forfeit fires; null if unknown */
    deadline: number | null;
    /** Called when the player clicks Claim Victory */
    onClaim: () => void;
    /** Show a warning indicator for the player whose timer expired */
    asTarget?: boolean;
    /** Use a more compact layout (for the narrow/compact sidebar) */
    compact?: boolean;
}

function useDeadlineCountdown(deadline: number | null): string | null {
    const [remaining, setRemaining] = useState<number | null>(
        deadline !== null ? Math.max(0, deadline - Date.now()) : null
    );

    useEffect(() => {
        if (deadline === null) {
            setRemaining(null);
            return;
        }
        const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [deadline]);

    if (remaining === null) return null;
    const totalSecs = Math.ceil(remaining / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/** Blinking red triangle warning — shown to the player whose timer expired */
function TimerExpiredIndicator() {
    return (
        <span
            className="inline-flex items-center animate-pulse"
            title="Your time has expired"
        >
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M10 2L18.66 17H1.34L10 2Z"
                    fill="#ef4444"
                    stroke="#991b1b"
                    strokeWidth="1"
                />
                <text x="10" y="15" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">!</text>
            </svg>
        </span>
    );
}

export function ClaimVictoryButton({ deadline, onClaim, asTarget = false, compact = false }: ClaimVictoryButtonProps) {
    const countdown = useDeadlineCountdown(deadline);

    if (asTarget) {
        return <TimerExpiredIndicator />;
    }

    return (
        <div className="flex flex-col items-center gap-0.5">
            <button
                onClick={onClaim}
                className={`bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-bold rounded px-1.5 py-0.5 text-[10px] leading-tight transition-colors ${compact ? 'text-center' : 'whitespace-nowrap'}`}
            >
                {compact ? <>Claim<br />Win</> : 'Claim Win'}
            </button>
            {countdown !== null && (
                <span className={`text-red-400/80 font-mono leading-tight ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
                    {countdown}
                </span>
            )}
        </div>
    );
}
