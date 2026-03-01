'use client';

import { Box, SxProps, Typography } from '@mui/material';

interface DeckPileProps {
    cardCount: number;
    sx?: SxProps;
}

export default function DeckPile({ cardCount, sx }: DeckPileProps) {
    const styles = {
        deckPile: {
            width: '80px',
            flexShrink: 0,
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
        },
        cardBack: {
            width: '60px',
            height: '84px',
            borderRadius: '0.375rem',
            backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        },
        deckCount: {
            position: 'absolute',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
    };

    return (
        <Box sx={{ ...styles.deckPile, ...sx }}>
            <Box sx={styles.cardBack} />
            <Typography sx={styles.deckCount}>{cardCount}</Typography>
        </Box>
    );
}
