'use client';

import React from 'react';
import { Box } from '@mui/material';
// import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import Login from '../_components/Auth/Login/Login';


const Auth: React.FC = () => {
    const mainContainerStyle = {
        position: 'relative',
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: '4.5rem',
    };

    return (
        <Box sx={mainContainerStyle}>
            {/* <LorcanaBanner /> */}
            <Login />
        </Box>
    );
};

export default Auth;
