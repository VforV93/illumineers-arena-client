import React, { useState } from 'react';
import { Box, Divider, Menu, MenuItem, Button, IconButton } from '@mui/material';
import { ArrowDropDown } from '@mui/icons-material';
import NextLinkMui from './_subcomponents/NextLinkMui/NextLinkMui';
import { IControlHubProps } from './ControlHubTypes';
import { FaDiscord } from 'react-icons/fa';
import { DISCORD_LINK, KOFI_LINK } from '@/app/_utils/commonStrings';

const ControlHub: React.FC<IControlHubProps> = ({
    user,
    logout,
}) => {
    const isDev = process.env.NODE_ENV === 'development';
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleClose();
        logout?.();
    };
    const styles = {
        wrapperContainer:{
            position: 'absolute',
            top: 10,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
        },
        defaultMainContainer: {
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            ml: '1rem',
        },
        backButton: {
            color: '#fff',
            mt: '.5vh',
            fontWeight: '600',
            fontSize: '1.5rem',
        },
        exitText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '600',
            color: '#fff',
            mt: '.5vh',
            mr: '.5vw',
        },
        profileBox: {
            display: 'flex',
            borderRadius: '50px',
            backgroundColor: 'rgb(0, 0, 0, 0.40)',
            backdropFilter: 'blur(20px)',
            height: '48px',
            justifyContent: 'space-around',
            alignItems: 'center',
            alignContent: 'center',
            p: '0.5rem 1rem',
        },
        profileLink: {
            fontWeight: '600',
            fontSize: '1.2em',
            p: '0.5rem',
            textDecoration: 'none',
            color: '#fff',
            '&:hover': {
                color: '#e3caa8',
            },
        },
        usernameButton: {
            fontWeight: '600',
            fontSize: '1.2em',
            color: '#fff',
            textTransform: 'none',
            backgroundColor: 'transparent',
            '&:hover': {
                color: '#e3caa8',
                backgroundColor: 'transparent',
            },
        },
        menu: {
            '& .MuiPaper-root': {
                backgroundColor: 'rgb(0, 0, 0, 0.40)',
                backdropFilter: 'blur(20px)',
                color: '#fff',
            },
        },
        menuItem: {
            color: '#fff',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#e3caa8',
            },
        },
        socialIconsBox: {
            display: 'flex',
            height: '48px',
            borderRadius: '50px 0 0 50px',
            backgroundColor: 'rgb(0, 0, 0, 0.40)',
            backdropFilter: 'blur(20px)',
            alignItems: 'center',
            p: '1rem',
        },
        iconButton: {
            color: '#fff',
            '&:hover': { color: '#e3caa8' },
        },

    }


    return (
        <Box sx={styles.wrapperContainer}>
            <Box sx={styles.defaultMainContainer}>
                <Box sx={styles.profileBox}>
                    <NextLinkMui href="/Unimplemented" sx={styles.profileLink}>
                        Unimplemented
                    </NextLinkMui>
                    <NextLinkMui href="/DeckPage" sx={styles.profileLink}>
                        Decks
                    </NextLinkMui>
                    <NextLinkMui href="/Terms" sx={styles.profileLink}>
                        Terms
                    </NextLinkMui>
                    {(user) ? (
                        <>
                            <Divider
                                orientation="vertical"
                                flexItem
                                sx={{ borderColor: '#ffffff4D', mx: 1 }}
                            />
                            {user.preferences?.avatar && (
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={`/lorcana/avatar/profile-${user.preferences.avatar}.webp`}
                                        alt="avatar"
                                        style={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                            border: '2px solid rgba(255,255,255,0.3)'
                                        }}
                                    />
                                </Box>
                            )}
                            <Button
                                onClick={handleClick}
                                endIcon={<ArrowDropDown />}
                                sx={styles.usernameButton}
                            >
                                {user.username}
                            </Button>
                            <Menu
                                anchorEl={anchorEl}
                                open={open}
                                onClose={handleClose}
                                sx={styles.menu}
                            >
                                <MenuItem onClick={handleClose} sx={styles.menuItem}>
                                    <NextLinkMui href="/Preferences" sx={{ color: 'inherit', textDecoration: 'none' }}>
                                        Preferences
                                    </NextLinkMui>
                                </MenuItem>
                                <MenuItem onClick={handleLogout} sx={styles.menuItem}>
                                    Log Out
                                </MenuItem>
                            </Menu>
                        </>
                    ) : (isDev) ? (
                        // Disable login on Prod for now
                        <NextLinkMui href="/auth" sx={styles.profileLink}>
                            Log In
                        </NextLinkMui>
                    ): null}
                </Box>
                <Box sx={styles.socialIconsBox}>
                    <NextLinkMui
                        href={DISCORD_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <IconButton sx={styles.iconButton}>
                            <FaDiscord />
                        </IconButton>
                    </NextLinkMui>
                    <NextLinkMui
                        href={KOFI_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <IconButton sx={styles.iconButton}>
                            <img src="/kofi_icon.svg" alt="Kofi" width={24} height={24} />
                        </IconButton>
                    </NextLinkMui>
                    {/* <NextLinkMui
                        href="#" // TODO: change to github link
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <IconButton sx={styles.iconButton}>
                            <GitHub />
                        </IconButton>
                    </NextLinkMui> */}
                </Box>
            </Box>
            {/* <Box sx={{ mt: 1 }}>
                <Box sx={styles.socialIconsBox}>
                    <Typography>
                        Looking for <NextLinkMui sx={{ color: 'white', textDecorationColor: 'white' }} href="https://petranaki.net/Arena/MainMenu.php">original Illumineers Arena</NextLinkMui>?
                    </Typography>
                </Box>
            </Box> */}
        </Box>
    );
};

export default ControlHub;
