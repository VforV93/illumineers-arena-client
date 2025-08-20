import React from 'react';
import { Box, Typography } from '@mui/material';
import { s3ImageURL, s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { DISCLAIMER } from '../_utils/commonStrings';


export default function DeckLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // ----------------------Styles-----------------------------//
    const styles = {
        mainContainer: {
            height: '100vh',
            overflow: 'hidden',
            backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
        },
        overlayStyle:{
            padding: '30px',
            zIndex: 10,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            border: '3px solid transparent',
            backdropFilter: 'blur(30px)',
            borderRadius:'15px',
            width: '95vw',
            justifySelf:'center',
            height: '81vh',
        },
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: '0.90rem',
        },
    }
    return (
        // TODO: Update this to use Card
        <Box sx={styles.mainContainer}>
            <Box sx={styles.overlayStyle}>
                {children}
            </Box>
            <Typography variant="body1" sx={styles.disclaimer}>
                {DISCLAIMER}
            </Typography>
        </Box>
    )
}