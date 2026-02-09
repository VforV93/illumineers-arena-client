'use client';

import React, { useEffect } from 'react';
import { Box, Button, CircularProgress } from '@mui/material';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import Login from '../_components/Auth/Login/Login';
import Disclaimer from '../_components/_sharedcomponents/Disclaimer/Disclaimer';
import { DISCORD_LINK } from '../_utils/commonStrings';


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
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 0,
                    top: '12rem',
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: 'stretch',
                    justifyContent: 'center',
                    width: '100%',
                    px: '1.5rem',
                    gap: '1.5rem',
                    mt: '1.5rem',
                }}
            >
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                    <Login />
                </Box>
                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Box
                        sx={{
                            fontSize: '0.9rem',
                            color: 'rgba(255,255,255,0.9)',
                            textAlign: 'left',
                            borderRadius: '0.75rem',
                            border: '1px solid rgba(255,255,255,0.12)',
                            backgroundColor: 'rgba(0,0,0,0.55)',
                            padding: '1.25rem 1.5rem',
                            lineHeight: 1.5,
                            height: 'auto',
                        }}
                    >
                        <Box sx={{ fontWeight: 600, mb: 1 }}>
                            What is Illumineers Arena?
                        </Box>
                        <Box mb={2}>
                            Illumineers Arena is an unofficial, fan-made way to enjoy Disney Lorcana online.
                            There is no official Lorcana client, so we provide tools that let you build decks,
                            experiment with lists, and play matches in your browser.
                        </Box>
                        <Box mb={2}>
                            It’s free to join: create an account, save your decks and preferences, and connect
                            with other players through our community features.
                        </Box>
                        <Box mb={2}>
                            Matchmaking currently pairs you for single games, and we’re actively working on
                            best-of-three and ranked ladders, which will be available soon.
                        </Box>
                        <Box mt={2} sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                            <Button
                                variant="contained"
                                color="primary"
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: '999px',
                                    px: 3,
                                    py: 1,
                                    backgroundColor: '#5865F2',
                                    boxShadow: '0 4px 14px rgba(88,101,242,0.45)',
                                    '&:hover': {
                                        backgroundColor: '#4752C4',
                                        boxShadow: '0 6px 18px rgba(88,101,242,0.65)',
                                    }
                                }}
                                startIcon={
                                    <Box
                                        component="img"
                                        src="/discord.svg"
                                        alt="Discord"
                                        sx={{ width: 20, height: 20 }}
                                    />
                                }
                                href={DISCORD_LINK}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Join our Discord community
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Disclaimer size="0.80rem" alternativeText={"Illumineers Arena is a fan-made project and operates independently from The Walt Disney Company, Disney Enterprises, Inc., and all of their subsidiaries or affiliated entities. Any Disney-related artwork, trademarks, characters, or other intellectual property referenced or displayed on this site remain the sole property of Disney Enterprises, Inc. and its related companies. \
Our references to Disney intellectual property are intended only for non-commercial, educational, and entertainment purposes and are made with respect for applicable fair use, nominative use, and other relevant intellectual property laws. Using this platform to stream or broadcast content in a way that could imply official endorsement or affiliation with Disney is strictly prohibited. Nothing on this site should be understood as implying any official relationship, endorsement, or sponsorship by Disney."} />
        </Box>
    );
};

export default Auth;
