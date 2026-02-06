'use client';

import React, { useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import Login from '../_components/Auth/Login/Login';
import Disclaimer from '../_components/_sharedcomponents/Disclaimer/Disclaimer';


const Auth: React.FC = () => {
    const { data: session, status } = useSession();
    const searchParams = useSearchParams();
    const router = useRouter();
    const callbackUrl = searchParams.get('callbackUrl') || '/';

    useEffect(() => {
        // If user is already authenticated, redirect to callbackUrl or home
        if (status === 'authenticated' && session) {
            router.push(callbackUrl);
        }
    }, [status, session, callbackUrl, router]);

    const mainContainerStyle = {
        position: 'relative',
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        // paddingTop: '4.5rem',
    };

    // Show loading spinner while checking authentication status or if already authenticated (before redirect)
    if (status === 'loading' || (status === 'authenticated' && session)) {
        return (
            <Box sx={{ 
                ...mainContainerStyle, 
                justifyContent: 'center', 
                alignItems: 'center' 
            }}>
                <CircularProgress sx={{ color: 'white' }} />
            </Box>
        );
    }

    return (
        <Box sx={mainContainerStyle}>
            <LorcanaBanner />
            <Login />
            <Disclaimer />
        </Box>
    );
};

export default Auth;
