'use client';

import React, { useState } from 'react';
import { Box, Button, Card, CardContent, Typography, CircularProgress } from '@mui/material';
import { useUser } from '@/app/_contexts/User.context';
import { useSearchParams } from 'next/navigation';

const Login: React.FC = () => {
    const isDev = process.env.NODE_ENV === 'development';
    const { login, devLogin } = useUser();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/';
    const error = searchParams.get('error');
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    
    // ------------------------STYLES------------------------//
    const loginStyles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
           // pt: '12em',
        },
        primaryCard: {
            width: { xs: '90vw', sm: '70vw', md: '60vw', lg: '30vw' },
            p: '2.5em',
            borderRadius: '1.5em',
            backgroundColor: 'rgba(47, 38, 174, 0.32)',
            backdropFilter: 'blur(5px)',
            mb: '2em',
        },
        heading: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: '2em',
            color: '#fff',
            mb: '.5em',
        },
        button: {
            width: '100%',
            height: '3em',
            borderRadius: '0.5em',
            fontFamily: 'var(--font-barlow), sans-serif',
            fontSize: '1.2em',
            mb: '1em',
        },
    };

    return (
        <Box sx={loginStyles.container}>
            <Card sx={loginStyles.primaryCard}>
                <CardContent>
                    <Typography variant="h3" sx={loginStyles.heading}>
                        Login
                    </Typography>
                    {error && (
                        <Box sx={{ 
                            mb: 2, 
                            p: 2, 
                            backgroundColor: 'rgba(255, 0, 0, 0.1)', 
                            borderRadius: '0.5em',
                            border: '1px solid rgba(255, 0, 0, 0.3)'
                        }}>
                            <Typography variant="body2" sx={{ color: '#ff6b6b', mb: 1 }}>
                                Login failed. This might be due to a timeout connecting to Discord.
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#fff', fontSize: '0.9em' }}>
                                Please try again. If the problem persists, check your internet connection.
                            </Typography>
                        </Box>
                    )}
                    {/* Login with Google */}
                    {/* <Button
                        variant="contained"
                        sx={{ ...loginStyles.button, backgroundColor: '#db4437' }}
                        onClick={() => login('google', callbackUrl)}
                    >
                        Login with Google
                    </Button> */}
                    {/* Login with Discord */}
                    <Button
                        variant="contained"
                        sx={{ ...loginStyles.button, backgroundColor: '#7289da' }}
                        onClick={() => {
                            setIsLoggingIn(true);
                            login('discord', callbackUrl);
                        }}
                        disabled={isLoggingIn}
                    >
                        {isLoggingIn ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'white' }}>
                                <CircularProgress size={20} sx={{ color: 'white' }} />
                                Logging in...
                            </Box>
                        ) : (
                            'Login with Discord'
                        )}
                    </Button>
                    {/* <Button
                        variant="contained"
                        sx={{ ...loginStyles.button }}
                        onClick={() => router.push('/')}
                    >
                        Back
                    </Button> */}
                    { isDev && 
						<>
						    <Button
						        variant="contained"
						        sx={{ ...loginStyles.button, backgroundColor: 'Grey' }}
						        onClick={() => {
                                    setIsLoggingIn(true);
                                    devLogin('Order66', callbackUrl);
                                }}
						        disabled={isLoggingIn}
						    >
                                {isLoggingIn ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'white' }}>
                                        <CircularProgress size={20} sx={{ color: 'white' }} />
                                        Logging in...
                                    </Box>
                                ) : (
                                    'Login as Order66'
                                )}
						    </Button>
						    <Button
						        variant="contained"
						        sx={{ ...loginStyles.button, backgroundColor: 'Grey' }}
						        onClick={() => {
                                    setIsLoggingIn(true);
                                    devLogin('ThisIsTheWay', callbackUrl);
                                }}
						        disabled={isLoggingIn}
						    >
                                {isLoggingIn ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'white' }}>
                                        <CircularProgress size={20} sx={{ color: 'white' }} />
                                        Logging in...
                                    </Box>
                                ) : (
                                    'Login as ThisIsTheWay'
                                )}
						    </Button>
						</>
                    }
                </CardContent>
            </Card>
        </Box>
    );
};

export default Login;
