'use client';

import { Box, IconButton } from '@mui/material';
import { ChatBubbleOutline } from '@mui/icons-material';
import Inkwell from '../_subcomponents/PlayerTray/Inkwell';
import PlayerHand from '../_subcomponents/PlayerTray/PlayerHand';
import CardActionTray from '../_subcomponents/PlayerTray/CardActionTray';
import { useGame } from '@/app/_contexts/Game.context';

interface PlayerCardTrayProps {
    trayPlayer: string;
    sidebarOpen: boolean;
}

export function PlayerCardTray({ trayPlayer, sidebarOpen }: PlayerCardTrayProps) {
    const { gameState, connectedPlayer } = useGame();

    if (!gameState || !gameState.players || !gameState.players[trayPlayer]) return null;

    const activePlayer = gameState.players[connectedPlayer].isActionPhaseActivePlayer;
    const phase = gameState.phase;

    const styles = {
        container: {
            display: 'flex',
            width: '100%',
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            padding: '0.0 0.3rem',
        },
        playerTurnAura: {
            height: '10rem',
            position: 'absolute',
            width: '100%',
            bottom: '-10rem',
            boxShadow: activePlayer === true ? '0px -20px 35px var(--initiative-blue)' : phase === 'regroup' || phase === 'setup' ? '0px -15px 35px rgba(187, 169, 0, 255)' : 'none',
            transition: 'box-shadow .5s',
            left: '0',
            right: '0',
            marginInline: 'auto',
        },
        leftSection: {
            width: '128px', // 32 * 4 = 128px (w-32)
            minWidth: '128px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            padding: '4px',
        },
        centerSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            marginTop: '0px', // As seen in the HTML
        },
        rightSection: {
            width: '128px', // 32 * 4 = 128px (w-32)
            minWidth: '128px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px',
        },
        controlsBox: {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            alignItems: 'center',
        },
        controlButton: {
            color: '#9ca3af',
            '&:hover': {
                color: '#d1d5db',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
        }
    };

    return (
        <>
            <Box sx={styles.playerTurnAura} />
            <Box sx={styles.container}>
                {/* Left Section - Inkwell */}
                <Box sx={styles.leftSection}>
                    <Inkwell trayPlayer={trayPlayer} />
                </Box>

                {/* Center Section - Player Hand */}
                <Box sx={styles.centerSection}>

                </Box>

                {/* Right Section - Controls */}
                <Box sx={styles.rightSection}>
                    <Box sx={styles.controlsBox}>
                        <CardActionTray />
                        <IconButton sx={styles.controlButton}>
                            <ChatBubbleOutline />
                        </IconButton>
                    </Box>
                </Box>
            </Box>
        </>
    );
}
