'use client';

import { Box, Typography } from '@mui/material';
import type { ConnectionStatus } from '@/app/_contexts/Game.context';

interface ConnectionStatusBannerProps {
    latencyMs: number | null;
    connectionStatus: ConnectionStatus;
}

export function ConnectionStatusBanner({ latencyMs, connectionStatus }: ConnectionStatusBannerProps) {
    const isHighLatency = latencyMs !== null && latencyMs > 250;
    const isReconnecting = connectionStatus === 'reconnecting';

    if (!isHighLatency && !isReconnecting) {
        return null;
    }

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1400,
                bgcolor: 'rgba(245, 158, 11, 0.35)',
                backdropFilter: 'blur(8px)',
                borderBottom: '1px solid rgba(245, 158, 11, 0.25)',
                textAlign: 'center',
                py: { xs: 0.5, md: 1 },
            }}
        >
            <Typography
                component="span"
                sx={{
                    color: '#fff',
                    textShadow: '0 1px 3px rgba(0,0,0,0.6)',
                    fontSize: { xs: '0.75rem', md: '0.875rem' },
                    fontWeight: 600,
                    display: { xs: 'none', md: 'inline' },
                }}
            >
                {isHighLatency && latencyMs !== null
                    ? `⚠ Low connection — ${latencyMs}ms`
                    : '⚠ Low connection'}
            </Typography>
            <Typography
                component="span"
                sx={{
                    color: '#fff',
                    textShadow: '0 1px 3px rgba(0,0,0,0.6)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: { xs: 'inline', md: 'none' },
                }}
            >
                ⚠ Low connection
            </Typography>
        </Box>
    );
}
