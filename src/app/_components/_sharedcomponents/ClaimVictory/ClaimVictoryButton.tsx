'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/app/_components/ui/button';
import { cn } from '@/lib/utils';

interface ClaimVictoryButtonProps {
    /** Unix ms timestamp when the auto-forfeit fires; null if unknown */
    deadline: number | null;
    /** Called when the player clicks Claim Victory */
    onClaim: () => void;
    /** Use a more compact layout (for the narrow/compact sidebar) on mobile */
    isMobile?: boolean;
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

export function ClaimVictoryButton({ deadline, onClaim, isMobile = false }: ClaimVictoryButtonProps) {
    const countdown = useDeadlineCountdown(deadline);

    return (
        <div
            className={cn(
                'flex w-full',
                isMobile ? 'flex-row items-center gap-2' : 'flex-col items-stretch gap-1'
            )}
        >
            <Button
                type="button"
                variant="done"
                size="sm"
                className={cn(isMobile ? 'min-w-0 flex-1' : 'w-full')}
                onClick={onClaim}
            >
                Claim Win
            </Button>
            {countdown !== null && (
                <span
                    className={cn(
                        'shrink-0 font-mono text-xs tabular-nums leading-tight text-emerald-200/80',
                        isMobile ? 'text-right' : 'text-center'
                    )}
                >
                    {countdown}
                </span>
            )}
        </div>
    );
}
