'use client';
import React from 'react';
import {
    Box,
    Typography,
    Dialog,
    DialogContent,
    DialogActions,
} from '@mui/material';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { setWelcomeUpdateMessage } from '@/app/_hooks/data/users';
import { DISCORD_LINK } from '@/app/_utils/commonStrings';

interface WhatsNewPopupProps {
    open: boolean;
    onClose: () => void;
}

const WhatsNewPopup: React.FC<WhatsNewPopupProps> = ({ open, onClose }) => {

    const handleClose = async () => {
        await setWelcomeUpdateMessage();
        onClose();
    };

    const styles = {
        dialog: {
            '& .MuiDialog-paper': {
                backgroundColor: '#1E2D32',
                borderRadius: '20px',
                maxWidth: '720px',
                width: '100%',
                padding: '20px',
                border: '2px solid transparent',
                background:
                    'linear-gradient(#0F1F27, #030C13) padding-box, linear-gradient(to top, #30434B, #50717D) border-box',
            },
        },
        title: {
            color: '#018DC1',
            fontSize: '2rem',
            textAlign: 'left',
            marginBottom: '16px',
        },
        subtitle: {
            fontSize: '1.2rem',
            color: '#fff',
            marginTop: '0.5rem',
            marginBottom: '0.5rem',
        },
        whatsNewList: {
            pl: '16px',
            mt: '4px',
            '& li::marker': { color: '#B4DCEB' },
        },
        whatsNewItem: {
            color: '#B4DCEB',
            fontSize: '0.9rem',
            marginBottom: '6px',
        },
        actions: {
            justifyContent: 'center',
            padding: '16px 0',
            gap: '16px',
        },
        closeButton: {
            backgroundColor: '#2F7DB6',
            color: '#fff',
            '&:hover': { backgroundColor: '#3590D2' },
            minWidth: '120px',
        },
        discordButton: {
            backgroundColor: '#5865F2',
            color: '#fff',
            '&:hover': { backgroundColor: '#4752C4' },
            minWidth: '140px',
        },
    } as const;

    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                if (reason === 'backdropClick') return; // disable backdrop closing
                onClose();
            }}
            disableEscapeKeyDown
            aria-labelledby="whats-new-dialog-title"
            sx={styles.dialog}
        >
            <DialogContent>
                <Typography variant="h4" sx={styles.title} id="whats-new-dialog-title">
                    👋 Welcome!
                </Typography>

                <Typography component="p" variant="body2" sx={{ ...styles.whatsNewItem, mb: '12px', fontSize: '1rem' }}>
                    The site has just been released and there is still a lot of work to do—we ask for your patience. We are moving forward and doing our best to implement everything as quickly as we can.
                </Typography>
                <Typography component="p" variant="body2" sx={{ ...styles.whatsNewItem, mb: '12px', fontSize: '1rem' }}>
                    The new ❄️<strong>Winterspell</strong> set has been almost fully implemented at the card level and is available to everyone right away through the <strong>Set preview</strong> format. Many cards across the game are still to be implemented, so please bear with us—we are prioritizing the most played cards, but you can also request cards through our Discord. <br />
                    <Box component="a" href={DISCORD_LINK} target="_blank" rel="noopener noreferrer" sx={{ color: '#5DA9E9', textDecoration: 'underline', '&:hover': { color: '#7BB8ED' } }}>Join us on Discord</Box> to stay updated and share feedback.
                </Typography>
                <Typography component="p" variant="body2" sx={{ ...styles.whatsNewItem, mb: '16px', fontSize: '1rem' }}>
                    Here's a quick tour of the main parts of the site:
                </Typography>

                <Typography variant="h5" sx={styles.subtitle}>
                    🏠 Home Page
                </Typography>
                <Box component="ul" sx={styles.whatsNewList}>
                    <li>
                        <Typography component="span" variant="body2" sx={styles.whatsNewItem}>
                            <strong>Quick Match</strong> – Jump into random matchmaking to play against other players instantly.
                        </Typography>
                    </li>
                    <li>
                        <Typography component="span" variant="body2" sx={styles.whatsNewItem}>
                            <strong>Lobby</strong> – Want to play with a specific person? Use the lobby to create or join a game with friends.
                        </Typography>
                    </li>
                </Box>

                <Typography variant="h5" sx={styles.subtitle}>
                    🃏 Deck Page
                </Typography>
                <Box component="ul" sx={styles.whatsNewList}>
                    <li>
                        <Typography component="span" variant="body2" sx={styles.whatsNewItem}>
                            <strong>Built-in Decks</strong> – Explore pre-built decks to get started quickly and see what's possible.
                        </Typography>
                    </li>
                    <li>
                        <Typography component="span" variant="body2" sx={styles.whatsNewItem}>
                            <strong>Create New Decks</strong> – Build your own custom decks from available cards. <em>Note: Not all cards are implemented yet, but we're working on it!</em>
                        </Typography>
                    </li>
                </Box>

                <Typography variant="h5" sx={styles.subtitle}>
                    📋 Unimplemented Page
                </Typography>
                <Box component="ul" sx={styles.whatsNewList}>
                    <li>
                        <Typography component="span" variant="body2" sx={styles.whatsNewItem}>
                            Check out the cards that will be implemented in the near future. We're constantly expanding the card library!
                        </Typography>
                    </li>
                </Box>
            </DialogContent>
            <DialogActions sx={styles.actions}>
                <PreferenceButton buttonFnc={handleClose} text="Got it!" variant="standard" />
            </DialogActions>
        </Dialog>
    );
};

export default WhatsNewPopup;