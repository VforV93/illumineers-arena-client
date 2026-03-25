'use client';

import { useEffect, useState } from 'react';

interface ClaimVictoryButtonProps {
    /** Unix ms timestamp when the auto-forfeit fires; null if unknown */
    deadline: number | null;
    /** Called when the player clicks Claim Victory */
    onClaim: () => void;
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


export function ClaimVictoryButton({ deadline, onClaim, compact = false }: ClaimVictoryButtonProps) {
    const countdown = useDeadlineCountdown(deadline);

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
