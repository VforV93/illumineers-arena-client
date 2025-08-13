import React, { useState, useEffect } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { IBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';

const LoreCounter: React.FC = ({
}) => {
    const { gameState, connectedPlayer, getOpponent } = useGame();
    const { isPortrait } = useScreenOrientation();

    const playerLore = gameState.players[connectedPlayer].lore;
    const opponentPlayer = getOpponent(connectedPlayer);
    const opponentLore = gameState.players[opponentPlayer].lore;


    // const [playerCounter, setPlayerCounter] = useState(playerLore);
    // const [opponentCounter, setOpponentCounter] = useState(opponentLore);
    // const [playerAnimationKey, setPlayerAnimationKey] = useState(0);
    // const [opponentAnimationKey, setOpponentAnimationKey] = useState(0);

    // ----------------Styles----------------//
    const styles = {
        loreLayer: {
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            height: '100%',
            width: '5rem',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 0',
        },
        number: {
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white',
            width: '3rem',
            height: '3rem',
            position: 'absolute',
            bottom: '1.2rem',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
            height: '7rem',
            minHeight: '5rem',
            width: '100%',
            position: 'relative',
            // alignItems: 'center',
            display: 'flex',
            justifyContent: 'center',
            background: 'url(\'lorcana/game/Lore.svg\') no-repeat center center',
        },
        buttonContainer: {
            position: 'absolute',
            top: '50%',
            left: '6rem',
            transform: 'translateY(-50%)',
            zIndex: 10,
        },
        button: {
            minWidth: '2rem',
            height: '2rem',
            fontSize: '0.8rem',
            padding: '0.25rem',
        },
    }

    // const handlePlayerChange = (increment: boolean) => {
    //     setPlayerCounter(prev => increment ? prev + 1 : Math.max(0, prev - 1));
    //     setPlayerAnimationKey(prev => prev + 1);
    // };

    // const handleOpponentChange = (increment: boolean) => {
    //     setOpponentCounter(prev => increment ? prev + 1 : Math.max(0, prev - 1));
    //     setOpponentAnimationKey(prev => prev + 1);
    // };



    return (
        <Box sx={styles.loreLayer}>
            <Box sx={styles.loreLayerContent}>
                <Box key={`opponent-${opponentLore}`} sx={styles.number}>{opponentLore ?? 0}</Box>
            </Box>
            <Box sx={styles.loreLayerContent}>
                <Box key={`player-${playerLore}`} sx={styles.number}>{playerLore ?? 0}</Box>
            </Box>

            {/* Test buttons */}
            {/* <Box sx={styles.buttonContainer}>
                <Stack spacing={0.5}>
                    <Stack direction="row" spacing={0.5}>
                        <Button 
                            sx={styles.button} 
                            variant="contained" 
                            size="small"
                            onClick={() => handlePlayerChange(true)}
                        >
                            +P
                        </Button>
                        <Button 
                            sx={styles.button} 
                            variant="contained" 
                            size="small"
                            onClick={() => handlePlayerChange(false)}
                        >
                            -P
                        </Button>
                    </Stack>
                    <Stack direction="row" spacing={0.5}>
                        <Button 
                            sx={styles.button} 
                            variant="contained" 
                            size="small"
                            onClick={() => handleOpponentChange(true)}
                        >
                            +O
                        </Button>
                        <Button 
                            sx={styles.button} 
                            variant="contained" 
                            size="small"
                            onClick={() => handleOpponentChange(false)}
                        >
                            -O
                        </Button>
                    </Stack>
                </Stack>
            </Box> */}
        </Box>
    );
};

export default LoreCounter;
