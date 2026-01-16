'use client';
import React from 'react';
import Grid from '@mui/material/Grid';
import { Typography, Box } from '@mui/material';
import LorcanaBanner from './_components/_sharedcomponents/Banner/Banner';
import PublicGames from './_components/HomePage/PublicGames/PublicGames';
import HomePagePlayMode from './_components/HomePage/HomePagePlayMode';
import NewsColumn from './_components/HomePage/News/News';
import { DISCLAIMER } from './_utils/commonStrings';

const Home: React.FC = () => {
    // Define content for each column

    const styles = {
        gridContainer: {
            position: 'relative',
            overflow: 'hidden',
        },
        columnContainer: {
            display: 'flex',
            height: '100vh',
            margin: '0 auto',
            padding: '1rem 0.75rem 3rem',
        },
        column: {
            justifyContent: 'center',
            height: 'calc(100% - 8.5rem)',
            alignSelf: 'end',
            padding: '0 0.75rem',
        },
        columnLeft: {
            flex: '0 0 20%',
        },
        columnRight: {
            flex: '0 0 40%',
        },
        columnCenter: {
            flex: '1 1 100%',
        },
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: '0.75rem',
        },
    };
    return (
        <Grid container sx={styles.gridContainer}>

            <LorcanaBanner />

            <Box sx={styles.columnContainer}>
                <Box sx={{ ...styles.column, ...styles.columnLeft }}>
                    <PublicGames />
                </Box>
                <Box sx={{ ...styles.column, ...styles.columnCenter }}>
                    <HomePagePlayMode />
                </Box>
                <Box sx={{ ...styles.column, ...styles.columnRight }}>
                    <NewsColumn />
                </Box>
            </Box>

            <Grid size={12}>
                <Typography variant="body1" sx={styles.disclaimer}>
                    {DISCLAIMER}
                </Typography>
            </Grid>
        </Grid>
    );
};

export default Home;