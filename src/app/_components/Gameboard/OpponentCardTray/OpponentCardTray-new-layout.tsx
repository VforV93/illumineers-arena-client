'use client';

import { Box, IconButton } from '@mui/material';
import { AccessAlarm, SettingsOutlined, CloseOutlined } from '@mui/icons-material';
import { useGame } from '@/app/_contexts/Game.context';
import Inkwell from '../_subcomponents/PlayerTray/Inkwell';
import PlayerHand from '../_subcomponents/PlayerTray/PlayerHand';


interface OpponentCardTrayProps {
    trayPlayer: string;
    sidebarOpen: boolean;
}

export function OpponentCardTray({ trayPlayer, sidebarOpen }: OpponentCardTrayProps) {
    const { gameState, connectedPlayer } = useGame();

    const activePlayer = gameState.players[connectedPlayer].isActionPhaseActivePlayer;
    const phase = gameState.phase;

    if (!gameState) return null;

    const styles = {
        container: {
            display: 'flex',
            width: '100%',
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            padding: '0 0.3rem',
        },
        opponentTurnAura: {
            height: '10rem',
            width: '100%',
            position: 'absolute', 
            top: '-10rem',
            boxShadow: !activePlayer ? '0px 20px 35px var(--initiative-red)' : phase === 'regroup' || phase === 'setup' ? '0px 15px 35px rgba(187, 169, 0, 255)' : 'none',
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
            flexDirection: 'column-reverse',
            padding: '4px',
        },
        centerSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            marginTop: '-3.2px', // As seen in the HTML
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
        timerBox: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '4px',
            marginBottom: '8px',
        },
        timer: {
            color: '#9ca3af',
            fontSize: '1.5rem',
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
        },
    };

    return (
        <>
        <Box sx={styles.opponentTurnAura} />
        <Box sx={styles.container}>
            {/* Left Section - Inkwell */}
            <Box sx={styles.leftSection}>
                <Inkwell trayPlayer={trayPlayer} />
            </Box>
            
            {/* Center Section - Player Hand (as opponent) */}
            <Box sx={styles.centerSection}>
                <PlayerHand 
                    clickDisabled={true}
                    cards={gameState.players[trayPlayer]?.cardPiles['hand'] || []}
                    isOpponent
                />
            </Box>
            
            {/* Right Section - Controls */}
            <Box sx={styles.rightSection}>
                <Box sx={styles.timerBox}>
                    <AccessAlarm sx={styles.timer} />
                </Box>
                
                <Box sx={styles.controlsBox}>
                    <IconButton sx={styles.controlButton}>
                        <SettingsOutlined />
                    </IconButton>
                    <IconButton sx={styles.controlButton}>
                        <CloseOutlined />
                    </IconButton>
                </Box>
            </Box>
        </Box>
        </>
    );
}
