'use client';

import { Box, Typography } from '@mui/material';

interface ItemsZoneProps {
    items?: any[];
}

export default function ItemsZone({ items = [] }: ItemsZoneProps) {
    const styles = {
        itemsZone: {
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={styles.itemsZone}>
            <Typography sx={styles.zonePlaceholder}>Items</Typography>
        </Box>
    );
}
