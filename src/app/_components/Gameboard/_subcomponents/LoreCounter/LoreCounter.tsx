import React, { useState, useEffect } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { IBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { debugBorder } from '@/app/_utils/debug';
import DeckDiscard from '../PlayerTray/DeckDiscard';

const LoreCounter: React.FC = ({
}) => {
    const { gameState, connectedPlayer, getOpponent } = useGame();

    const playerLore = gameState.players[connectedPlayer].lore;
    const opponentPlayer = getOpponent(connectedPlayer);
    const opponentLore = gameState.players[opponentPlayer].lore;

    // ----------------Styles----------------//
    const styles = {
        container: {
            ...debugBorder('green'),
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
        },
        loreLayer: {
            ...debugBorder('red'),
            display: 'flex',
            flexDirection: 'row',
            position: 'relative',
            flex: 'none',
            height: '50%',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        opponentRow: {
            height: '50%',
            marginBottom: '1.1rem',
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundSize: 'contain',
            gap: '0.5rem',
        },
        playerRow: {
            height: '50%',
            marginTop: '1.1rem',
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundSize: 'contain',
            gap: '0.5rem',
        },
        number: {
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white',
            width: '3rem',
            height: '3rem',
            position: 'relative',
            bottom: '-10%',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            borderRadius: '100%',
            textAlign: 'center',
            lineHeight: '3rem',
            transition: 'all 0.3s ease-in-out',
            animation: 'counterPulse 0.6s ease-in-out',
            '@keyframes counterPulse': {
                '0%': {
                    transform: 'scale(1)',
                    color: 'rgba(0, 174, 255, 0.8)',
                },
                '50%': {
                    transform: 'scale(1.1)',
                    color: 'rgba(0, 174, 255, 0.8)',
                },
                '100%': {
                    transform: 'scale(1)',
                    color: 'white',
                },
            },
        },
        loreLayerContent: {
            height: '5rem',
            minHeight: '5rem',
            width: '100%',
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'url(\'lorcana/game/Lore.svg\') no-repeat center center',
        },
    }

    return (
        <Box sx={styles.container}>
            <Box sx={styles.opponentRow}>
                <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                <Box sx={styles.loreLayerContent}>
                    <Box key={`opponent-${opponentLore}`} sx={styles.number}>{opponentLore ?? 0}</Box>
                </Box>
            </Box>
            <Box sx={styles.playerRow}>
                <Box sx={styles.loreLayerContent}>
                    <Box key={`player-${playerLore}`} sx={styles.number}>{playerLore ?? 0}</Box>
                </Box>
                <DeckDiscard trayPlayer={connectedPlayer} />
            </Box>
        </Box>
    );
};

export default LoreCounter;
