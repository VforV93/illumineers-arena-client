'use client';

import { Box, IconButton, keyframes } from '@mui/material';
import { AccessAlarm, SettingsOutlined, CloseOutlined } from '@mui/icons-material';
import { useGame } from '@/app/_contexts/Game.context';
import Inkwell from '../_subcomponents/PlayerTray/Inkwell';
import PlayerHand from '../_subcomponents/PlayerTray/PlayerHand';
import GameCard from '../../_sharedcomponents/Cards/GameCard';
import { ICardData } from '../../_sharedcomponents/Cards/CardTypes';


interface OpponentCardTrayProps {
    trayPlayer: string;
}

export function OpponentCardTray({ trayPlayer }: OpponentCardTrayProps) {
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
        controlsBox: {
            display: 'flex',
            flexDirection: 'row',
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
