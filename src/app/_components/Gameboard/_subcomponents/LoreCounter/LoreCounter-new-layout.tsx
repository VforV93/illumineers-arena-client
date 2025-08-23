'use client';

import { Box, Typography } from '@mui/material';
import { DeckDiscard } from '@/app/_components/Gameboard/_subcomponents/PlayerTray/DeckDiscard';
import { useGame } from '@/app/_contexts/GameContext';
import { useEffect, useState } from 'react';

interface LoreCounterProps {
    trayPlayer: string;
    opponentPlayer: string;
}

export function LoreCounter({ trayPlayer, opponentPlayer }: LoreCounterProps) {
    const { gameState } = useGame();
    const [playerLore, setPlayerLore] = useState<number>(0);
    const [opponentLore, setOpponentLore] = useState<number>(0);
    const [showPlayerAnimation, setShowPlayerAnimation] = useState(false);
    const [showOpponentAnimation, setShowOpponentAnimation] = useState(false);

    useEffect(() => {
        if (gameState) {
            const newPlayerLore = gameState.players[trayPlayer]?.lore ?? 0;
            const newOpponentLore = gameState.players[opponentPlayer]?.lore ?? 0;

            if (newPlayerLore > playerLore) {
                setShowPlayerAnimation(true);
                setTimeout(() => setShowPlayerAnimation(false), 1000);
            }
            if (newOpponentLore > opponentLore) {
                setShowOpponentAnimation(true);
                setTimeout(() => setShowOpponentAnimation(false), 1000);
            }

            setPlayerLore(newPlayerLore);
            setOpponentLore(newOpponentLore);
        }
    }, [gameState, trayPlayer, opponentPlayer, playerLore, opponentLore]);

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%',
            position: 'relative',
        },
        opponentSection: {
            height: '50%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px',
            position: 'relative',
        },
        playerSection: {
            height: '50%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px',
            position: 'relative',
        },
        loreDisplay: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            padding: '8px',
            backgroundColor: 'rgba(0, 0, 0, 0.25)',
            borderRadius: '4px',
            border: '1px solid #475569',
            minWidth: '80px',
        },
        loreNumber: {
            fontSize: '2rem',
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
        },
        loreLabel: {
            fontSize: '1.25rem',
            fontWeight: '500',
            color: 'white',
            marginRight: '8px',
        },
        animation: {
            '@keyframes loreGain': {
                '0%': {
                    transform: 'scale(1)',
                    opacity: 1,
                },
                '50%': {
                    transform: 'scale(1.2)',
                    opacity: 0.8,
                },
                '100%': {
                    transform: 'scale(1)',
                    opacity: 1,
                },
            },
        },
        playerAnimation: {
            animation: showPlayerAnimation ? 'loreGain 1s ease-in-out' : 'none',
        },
        opponentAnimation: {
            animation: showOpponentAnimation ? 'loreGain 1s ease-in-out' : 'none',
        },
    };

    const animationStyles = `
        @keyframes loreGain {
            0% {
                transform: scale(1);
                opacity: 1;
            }
            50% {
                transform: scale(1.2);
                opacity: 0.8;
            }
            100% {
                transform: scale(1);
                opacity: 1;
            }
        }
    `;

    return (
        <>
            <style>{animationStyles}</style>
            <Box sx={styles.container}>
                {/* Opponent Section */}
                <Box sx={styles.opponentSection}>
                    <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                    <Box sx={[styles.loreDisplay, styles.opponentAnimation]}>
                        <Typography sx={styles.loreLabel}>Lore:</Typography>
                        <Typography sx={styles.loreNumber}>{opponentLore ?? 0}</Typography>
                    </Box>
                </Box>
                
                {/* Player Section */}
                <Box sx={styles.playerSection}>
                    <Box sx={[styles.loreDisplay, styles.playerAnimation]}>
                        <Typography sx={styles.loreLabel}>Lore:</Typography>
                        <Typography sx={styles.loreNumber}>{playerLore ?? 0}</Typography>
                    </Box>
                    <DeckDiscard trayPlayer={trayPlayer} />
                </Box>
            </Box>
        </>
    );
}
