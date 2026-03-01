'use client';

import { Box, SxProps, Typography } from '@mui/material';

interface DiscardPileProps {
    cardCount?: number;
    sx?: SxProps;
}

export default function DiscardPile({ cardCount = 0, sx }: DiscardPileProps) {
    const styles = {
        discardPile: {
            width: '80px',
            flexShrink: 0,
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={{ ...styles.discardPile, ...sx }}>
            <Typography sx={styles.zonePlaceholder}>Discard</Typography>
        </Box>
    );
}
