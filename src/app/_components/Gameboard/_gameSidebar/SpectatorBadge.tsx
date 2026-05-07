'use client';

import { Box } from '@mui/material';
import { Visibility } from '@mui/icons-material';

interface SpectatorBadgeProps {
    count: number;
}

export function SpectatorBadge({ count }: SpectatorBadgeProps) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                color: 'rgba(255,255,255,0.55)',
                fontSize: '0.65rem',
                fontWeight: 600,
                px: 0.5,
                lineHeight: 1,
            }}
            title={`${count} spectator${count !== 1 ? 's' : ''} watching`}
        >
            <Visibility sx={{ fontSize: '1rem' }} />
            <span>{count}</span>
        </Box>
    );
}
