'use client';
import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { DISCLAIMER, TITLE } from '../_utils/commonStrings';
import TermsContent from '../_components/Terms/TermsContent';

const TermsOfService: React.FC = () => {
    const router = useRouter();
    const handleExit = () => router.push('/');

    const styles = {
        mainContainer: {
            height: '100vh',
            overflow: 'hidden',
            backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
        },
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: '0.90rem',
        },
        lobbyTextStyle: {
            ml: '60px',
            fontSize: '2.5em',
            fontWeight: '600',
            color: 'white',
            alignSelf: 'flex-start',
            mt: '10px',
            cursor: 'pointer',
            zIndex: 2
        },
        brand: {
            fontSize: '3.0em',
            fontWeight: 600,
            color: 'white',
            letterSpacing: 1,
            cursor: 'pointer',
        },
        container: {
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: '24px',
        },
        cardWrapper: {
            position: 'relative' as const,
            width: 'min(100%, 1000px)',
        },
        card: {
            width: 'min(100%, 1000px)',
            maxHeight: 'calc(100vh - 160px)',
            backgroundColor: '#00000080',
            backdropFilter: 'blur(6px)',
            borderRadius: '18px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            color: 'white',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column' as const,
        },
        titleContainer: {
            display: 'flex',
            flexDirection: 'row' as const,
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        titleText: {
            margin: 0,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
        },
    };

    return (
        <Box sx={styles.mainContainer}>
            <Typography sx={styles.lobbyTextStyle} onClick={handleExit}>{TITLE}</Typography>

            <Box sx={styles.container}>
                <Box sx={styles.cardWrapper}>
                    <Box sx={styles.card}>
                        <Box sx={styles.titleContainer}>
                            <Typography variant="h4" sx={styles.titleText}>
                                Terms of Service
                            </Typography>
                            <PreferenceButton variant={'standard'} buttonFnc={handleExit} />
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <TermsContent scrollable={true} />
                    </Box>
                </Box>
            </Box>

            <Typography variant="body1" sx={styles.disclaimer}>
                {DISCLAIMER}
            </Typography>
        </Box>
    );
};

export default TermsOfService;
