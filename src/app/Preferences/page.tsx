'use client';
import { Box, Typography } from '@mui/material';
import PreferencesComponent from '@/app/_components/_sharedcomponents/Preferences/PreferencesComponent';
import React from 'react';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation'
import { TITLE } from '../_utils/commonStrings';
import Disclaimer from '../_components/_sharedcomponents/Disclaimer/Disclaimer';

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
            <Disclaimer />
        </Box>
    );
};

export default Preferences;
