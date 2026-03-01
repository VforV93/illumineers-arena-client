'use client';

import { Box, Typography } from '@mui/material';

interface LoreCounterProps {
    count: number;
    isCompact?: boolean;
}

export default function LoreCounter({ count, isCompact = false }: LoreCounterProps) {
    const styles = {
        loreCounter: {
            width: isCompact ? '50px' : '80px',
            height: isCompact ? '50px' : 'auto',
            flexShrink: 0,
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
    };

    return (
        <Box sx={styles.loreCounter}>
            <Typography sx={{ fontSize: isCompact ? '1.5rem' : '3rem', fontWeight: 'bold' }}>
                {count}
            </Typography>
        </Box>
    );
}
