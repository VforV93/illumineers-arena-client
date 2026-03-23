'use client';

import { Box, SxProps, Typography } from '@mui/material';

interface DeckPileProps {
    cardback: string;
    cardCount: number;
    /** Smaller size for mobile layout */
    compactSize?: boolean;
    sx?: SxProps;
}

export default function DeckPile({ cardback, cardCount, compactSize = false, sx }: DeckPileProps) {

    const cardbackUrl = `/lorcana/cardbacks/card-back-${cardback}.webp`;
    const pileW = compactSize ? '56px' : '80px';
    const cardW = compactSize ? '42px' : '60px';
    const cardH = compactSize ? '59px' : '84px';
    const countFontSize = compactSize ? '2rem' : '1.5rem';

    const styles = {
        deckPile: {
            width: pileW,
            flexShrink: 0,
            borderRadius: compactSize ? '0.375rem' : '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
        },
        cardBack: {
            width: cardW,
            height: cardH,
            borderRadius: compactSize ? '0.25rem' : '0.375rem',
            backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: `url(${cardbackUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
        },
        deckCount: {
            position: 'absolute',
            fontSize: countFontSize,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
    };

    return (
        <Box sx={{ ...styles.deckPile, ...sx } as SxProps}>
            <Box sx={styles.cardBack} />
            <Typography sx={styles.deckCount}>{cardCount}</Typography>
        </Box>
    );
}
