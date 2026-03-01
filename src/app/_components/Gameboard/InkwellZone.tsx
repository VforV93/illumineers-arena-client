'use client';

import { Box, Typography } from '@mui/material';

interface InkwellZoneProps {
    available: number;
    total: number;
    isCompact?: boolean;
}

export default function InkwellZone({ available, total, isCompact = false }: InkwellZoneProps) {
    const styles = {
        inkwellZone: {
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
            width: isCompact ? '70px' : 'auto',
            flexShrink: isCompact ? 0 : 1,
        },
        inkwellCompact: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(70, 100, 150, 0.5)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            width: '100%',
            height: '100%',
        },
        inkwellIcon: {
            fontSize: '1.5rem',
            filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))',
        },
        inkwellCounter: {
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={styles.inkwellZone}>
            {isCompact ? (
                <Box sx={styles.inkwellCompact}>
                    <Box sx={styles.inkwellIcon}>💧</Box>
                    <Typography sx={styles.inkwellCounter}>
                        {available}/{total}
                    </Typography>
                </Box>
            ) : (
                <Typography sx={styles.zonePlaceholder}>Inkwell</Typography>
            )}
        </Box>
    );
}
