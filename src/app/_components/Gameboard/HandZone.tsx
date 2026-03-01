'use client';

import { Box, Typography } from '@mui/material';

interface HandZoneProps {
    cardCount: number;
    isOpponent?: boolean;
}

export default function HandZone({ cardCount, isOpponent = false }: HandZoneProps) {
    const styles = {
        handZone: {
            flex: 1,
            minWidth: 0,
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
            position: 'relative',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={styles.handZone}>
            <Typography sx={styles.zonePlaceholder}>
                {isOpponent ? `Opponent Hand (${cardCount} cards)` : `Your Hand (${cardCount} cards)`}
            </Typography>
        </Box>
    );
}
