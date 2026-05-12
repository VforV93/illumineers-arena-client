'use client';

import { Box, CircularProgress, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import type { ConnectionStatus } from '@/app/_contexts/Game.context';

interface ReconnectingOverlayProps {
    connectionStatus: ConnectionStatus;
    onTimeout: () => void;
}

const SHOW_AFTER_MS = 3_000;
/** Total seconds after `reconnecting` before `onTimeout` fires (countdown shows time *remaining*). */
const HARD_TIMEOUT_S = 60;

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
                    onTimeoutRef.current();
                }
            }, 1_000);
        } else {
            // Connection restored or intentionally disconnected — reset everything.
            if (intervalRef.current !== null) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            reconnectingStartRef.current = null;
            setElapsedSeconds(0);
            setVisible(false);
        }

        return () => {
            if (intervalRef.current !== null) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [connectionStatus]);

    if (!visible) {
        return null;
    }

    const countdown = Math.max(0, HARD_TIMEOUT_S - elapsedSeconds);

    const content = (
        <>
            <CircularProgress sx={{ color: '#f59e0b', mb: 2 }} size={48} />
            <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, mb: 0.5 }}>
                Trying to reconnect…
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mb: 1.5 }}>
                please wait
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                Leaving in {countdown}s
            </Typography>
        </>
    );

    return (
        <>
            {/* Desktop: full-screen centred card */}
            <Box
                sx={{
                    display: { xs: 'none', sm: 'flex' },
                    position: 'fixed',
                    inset: 0,
                    zIndex: 1500,
                    bgcolor: 'rgba(0,0,0,0.75)',
                    backdropFilter: 'blur(4px)',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        bgcolor: 'rgba(28,25,23,0.9)',
                        borderRadius: 2,
                        px: 5,
                        py: 4,
                        minWidth: 280,
                    }}
                >
                    {content}
                </Box>
            </Box>

            {/* Mobile: slides in from top, occupies top 50% */}
            <Box
                sx={{
                    display: { xs: 'flex', sm: 'none' },
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '50vh',
                    zIndex: 1500,
                    bgcolor: 'rgba(0,0,0,0.75)',
                    backdropFilter: 'blur(4px)',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {content}
            </Box>
        </>
    );
}
