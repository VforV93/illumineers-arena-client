'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ConnectionStatus } from '@/app/_contexts/Game.context';
import { cn } from '@/lib/utils';

interface ReconnectingOverlayProps {
    connectionStatus: ConnectionStatus;
    onTimeout: () => void;
}

const SHOW_AFTER_MS = 3_000;
/** Total seconds after `reconnecting` before `onTimeout` fires (countdown shows time *remaining*). */
const HARD_TIMEOUT_S = 60;
/** Above PreferencesComponent (`z-[2000]`) and sidebar popovers (~2100). */
const OVERLAY_Z_INDEX = 3000;

export function ReconnectingOverlay({ connectionStatus, onTimeout }: ReconnectingOverlayProps) {
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [visible, setVisible] = useState(false);

    const reconnectingStartRef = useRef<number | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const onTimeoutRef = useRef(onTimeout);

    useEffect(() => {
        onTimeoutRef.current = onTimeout;
    }, [onTimeout]);

    useEffect(() => {
        if (connectionStatus === 'reconnecting') {
            
            if (reconnectingStartRef.current === null) {
                reconnectingStartRef.current = Date.now();
            }

            intervalRef.current = setInterval(() => {
                const elapsed = Math.floor((Date.now() - (reconnectingStartRef.current ?? Date.now())) / 1000);
                setElapsedSeconds(elapsed);

                if (elapsed >= SHOW_AFTER_MS / 1000) {
                    setVisible(true);
                }

                if (elapsed >= HARD_TIMEOUT_S) {
                    clearInterval(intervalRef.current!);
                    intervalRef.current = null;
                    onTimeoutRef.current();
                }
            }, 1_000);

            return () => {
                if (intervalRef.current !== null) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                }
            };
        }

        // Connection restored or intentionally disconnected — reset everything.
        if (intervalRef.current !== null) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        reconnectingStartRef.current = null;
        // Deferred so setState isn't synchronous in this effect body (see DiceRollPopup).
        const resetTimer = setTimeout(() => {
            setElapsedSeconds(0);
            setVisible(false);
        }, 0);

        return () => {
            clearTimeout(resetTimer);
        };
    }, [connectionStatus]);

    if (!visible) {
        return null;
    }

    const countdown = Math.max(0, HARD_TIMEOUT_S - elapsedSeconds);

    return (
        <div
            className={cn(
                'fixed inset-0 flex min-h-[100dvh] w-full items-center justify-center',
                'bg-black/70 backdrop-blur-sm',
                'p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]',
                'pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]',
                'sm:p-4'
            )}
            style={{ zIndex: OVERLAY_Z_INDEX }}
        >
            <div
                className={cn(
                    'mx-4 flex w-full max-w-md flex-col items-center gap-4 rounded-xl',
                    'border border-border bg-card px-6 py-8 text-center text-card-foreground shadow-xl',
                    'sm:px-10'
                )}
            >
                <Loader2
                    className="h-12 w-12 shrink-0 animate-spin text-amber-500"
                    aria-hidden
                />
                <div className="flex flex-col gap-1">
                    <p className="text-lg font-semibold tracking-tight text-foreground">
                        Trying to reconnect…
                    </p>
                    <p className="text-sm text-muted-foreground">please wait</p>
                </div>
                <p className="text-xs text-muted-foreground/80">Leaving in {countdown}s</p>
            </div>
        </div>
    );
}
