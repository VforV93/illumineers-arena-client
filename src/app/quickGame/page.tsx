'use client';
import React, { useEffect } from 'react';
import Grid from '@mui/material/Grid';
import { Box } from '@mui/material';
import FoundGame from '@/app/_components/QuickGame/FoundGame/FoundGame';
import { useGame } from '@/app/_contexts/Game.context';
import SearchingForGame from '@/app/_components/QuickGame/SearchingForGame/SearchingForGame';
import { useRouter } from 'next/navigation';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import Disclaimer from '../_components/_sharedcomponents/Disclaimer/Disclaimer';

const QuickGame: React.FC = () => {
    const router = useRouter();
    const { lobbyState, gameState, sendMessage } = useGame();

    const handleExit = () => {
        sendMessage('manualDisconnect');
        router.push('/');
    }

    useEffect(() => {
        if (gameState) {
            router.push('/GameBoard');
        } else {
            router.push('/quickGame');
        }
    }, [router, gameState, lobbyState]);

    // ------------------------STYLES------------------------//

    const styles = {
        containerStyle: {
            height: '100vh',
            overflow: 'hidden',
            backgroundImage: `url(${s3LorcanaBackgroundURL()})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        },
        searchBoxContainer: {
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
        },
    };
    return (
        <Grid container sx={styles.containerStyle}>
            <Grid size={12} height={'100%'}>
                <Box sx={styles.searchBoxContainer}>
                    {lobbyState ? (
                        <FoundGame />
                    ) : (
                        <SearchingForGame leaveQueue={handleExit} />
                    )}
                </Box>
            </Grid>
            <Disclaimer />
        </Grid>
    );
};

export default QuickGame;