import React from 'react';
import { Box } from '@mui/material';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import Disclaimer from '../_components/_sharedcomponents/Disclaimer/Disclaimer';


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
    }
    return (
        // TODO: Update this to use Card
        <Box sx={styles.mainContainer}>
            <Box sx={styles.overlayStyle}>
                {children}
            </Box>
            <Disclaimer />
        </Box>
    )
}