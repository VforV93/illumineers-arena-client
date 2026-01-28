'use client';
import { Box, Typography } from '@mui/material';
import PreferencesComponent from '@/app/_components/_sharedcomponents/Preferences/PreferencesComponent';
import React from 'react';
import { s3ImageURL, s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation'
import { DISCLAIMER, TITLE } from '../_utils/commonStrings';
import { useUser } from '../_contexts/User.context';

const Preferences: React.FC = () => {
    const router = useRouter();

    const handleExit = () => {
        router.push('/');
    }

    // ----------------------Styles-----------------------------//
    const styles = {
        lobbyTextStyle:{
            ml:'60px',
            fontSize: '2.5em',
            fontWeight: '600',
            color: 'white',
            alignSelf: 'flex-start',
            mt: '10px',
            cursor: 'pointer',
            zIndex: 2
        },
        mainContainer:{
            height: '100vh',
            overflow: 'hidden',
            backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display:'grid',
        },
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: '0.90rem',
        }
    };

    return (
        <Box sx={styles.mainContainer}>
            <Typography sx={styles.lobbyTextStyle} onClick={handleExit}>{TITLE}</Typography>
            <PreferencesComponent
                sidebarOpen={false}
                isPreferenceOpen={true}
                tabs={['general', 'soundOptions', 'cardBacks']}
                variant={'homePage'}
            />
            <Typography variant="body1" sx={styles.disclaimer}>
                {DISCLAIMER}
            </Typography>
        </Box>
    );
};

export default Preferences;
