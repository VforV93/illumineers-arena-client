'use client';

import { Box, Typography } from '@mui/material';

interface DiscardPileProps {
    cardCount?: number;
}

export default function DiscardPile({ cardCount = 0 }: DiscardPileProps) {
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
        <Box sx={styles.discardPile}>
            <Typography sx={styles.zonePlaceholder}>Discard</Typography>
        </Box>
    );
}
