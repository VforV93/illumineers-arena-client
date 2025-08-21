import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { IBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { debugBorder } from '@/app/_utils/debug';
import DeckDiscard from '../PlayerTray/DeckDiscard';

const LoreCounter: React.FC = ({
}) => {
    const { gameState, connectedPlayer, getOpponent } = useGame();
    const [prevPlayerLore, setPrevPlayerLore] = useState(0);
    const [prevOpponentLore, setPrevOpponentLore] = useState(0);
    const [playerAnimation, setPlayerAnimation] = useState<'increment' | 'decrement' | null>(null);
    const [opponentAnimation, setOpponentAnimation] = useState<'increment' | 'decrement' | null>(null);
    const [playerChangeValue, setPlayerChangeValue] = useState<number | null>(null);
    const [opponentChangeValue, setOpponentChangeValue] = useState<number | null>(null);

    const playerLore = gameState.players[connectedPlayer].lore;
    const opponentPlayer = getOpponent(connectedPlayer);
    const opponentLore = gameState.players[opponentPlayer].lore;

    // Track lore changes and set animation type
    useEffect(() => {
        if (prevPlayerLore !== 0 && playerLore !== prevPlayerLore) {
            const change = playerLore - prevPlayerLore;
            const animationType = change > 0 ? 'increment' : 'decrement';
            setPlayerAnimation(animationType);
            setPlayerChangeValue(change);
            setTimeout(() => {
                setPlayerAnimation(null);
                setPlayerChangeValue(null);
            }, 1000); // Reset after animation
        }
        setPrevPlayerLore(playerLore);
    }, [playerLore, prevPlayerLore]);

    useEffect(() => {
        if (prevOpponentLore !== 0 && opponentLore !== prevOpponentLore) {
            const change = opponentLore - prevOpponentLore;
            const animationType = change > 0 ? 'increment' : 'decrement';
            setOpponentAnimation(animationType);
            setOpponentChangeValue(change);
            setTimeout(() => {
                setOpponentAnimation(null);
                setOpponentChangeValue(null);
            }, 1000); // Reset after animation
        }
        setPrevOpponentLore(opponentLore);
    }, [opponentLore, prevOpponentLore]);

    // ----------------Styles----------------//
    const styles = {
        container: {
            ...debugBorder('green'),
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%',
            padding: '0.2em',
        },
        opponentRow: {
            // height: '50%',
            height: 'calc(50vh - min(5vh, 50px))',
            // marginBottom: '1.1rem',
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
            //  height: '50%',
            height: 'calc(50vh + min(5vh, 50px))',
            // height: 'calc(50vh  min(7vh, 70px))',
            // marginTop: '1.1rem',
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
            borderRadius: '0.5rem',
            textAlign: 'center',
            lineHeight: '3rem',
            margin: '0.5rem',
            transition: 'all 0.3s ease-in-out',
        },
        numberIncrement: {
            animation: 'loreIncrement 1s ease-out',
        },
        numberDecrement: {
            animation: 'loreDecrement 1s ease-out',
        },
        changeValue: {
            position: 'absolute',
            top: '-20px',
            right: '-10px',
            fontSize: '1rem',
            fontWeight: 'bold',
            zIndex: 10,
            animation: 'changeValueFloat 0.6s ease-out forwards',
        },
        changeValueIncrement: {
            color: 'rgba(0, 255, 0, 0.9)',
        },
        changeValueDecrement: {
            color: 'rgba(255, 0, 0, 0.9)',
        },
        loreLayerContent: {
            height: 'auto',
            width: '100%',
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
            // background: 'url(\'lorcana/game/Lore.svg\') no-repeat center center',
            '@keyframes loreIncrement': {
                '0%': {
                    transform: 'scale(1)',
                    color: 'rgb(179, 252, 179)',
                },
                '25%': {
                    transform: 'scale(1.2)',
                    color: 'rgba(0, 255, 0, 0.8)',
                },
                '50%': {
                    transform: 'scale(1.1)',
                    color: 'rgba(0, 255, 0, 0.8)',
                },
                '75%': {
                    transform: 'scale(1.05)',
                    color: 'rgb(179, 252, 179)',
                },
                '100%': {
                    transform: 'scale(1)',
                    color: 'white',
                },
            },
            '@keyframes loreDecrement': {
                '0%': {
                    transform: 'scale(1)',
                    color: 'rgba(255, 0, 0, 0.8)',
                },
                '25%': {
                    transform: 'scale(0.8)',
                    color: 'rgba(255, 100, 0, 0.8)',
                },
                '50%': {
                    transform: 'scale(0.9)',
                    color: 'rgba(255, 100, 0, 0.8)',
                },
                '75%': {
                    transform: 'scale(0.95)',
                    color: 'rgba(255, 0, 0, 0.8)',
                },
                '100%': {
                    transform: 'scale(1)',
                    color: 'white',
                },
            },
            '@keyframes changeValueFloat': {
                '0%': {
                    opacity: '0',
                    transform: 'translateY(0px) scale(0.8)',
                },
                '20%': {
                    opacity: '1',
                    transform: 'translateY(-10px) scale(1.1)',
                },
                '80%': {
                    opacity: '1',
                    transform: 'translateY(-20px) scale(1)',
                },
                '100%': {
                    opacity: '0',
                    transform: 'translateY(-30px) scale(0.9)',
                },
            },
        },
    }

    const getPlayerNumberStyle = () => {
        const baseStyle = styles.number;
        if (playerAnimation === 'increment') {
            return { ...baseStyle, ...styles.numberIncrement };
        } else if (playerAnimation === 'decrement') {
            return { ...baseStyle, ...styles.numberDecrement };
        }
        return baseStyle;
    };

    const getOpponentNumberStyle = () => {
        const baseStyle = styles.number;
        if (opponentAnimation === 'increment') {
            return { ...baseStyle, ...styles.numberIncrement };
        } else if (opponentAnimation === 'decrement') {
            return { ...baseStyle, ...styles.numberDecrement };
        }
        return baseStyle;
    };

    const getChangeValueStyle = (isIncrement: boolean) => {
        const baseStyle = styles.changeValue;
        if (isIncrement) {
            return { ...baseStyle, ...styles.changeValueIncrement };
        } else {
            return { ...baseStyle, ...styles.changeValueDecrement };
        }
    };

    return (
        <Box sx={styles.container}>
            <Box sx={styles.opponentRow}>
                <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                <Box sx={styles.loreLayerContent}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {/* <span style={{ color: 'white', fontSize: '1.5rem' }}>Lore:</span> */}
                        <Box key={`opponent-${opponentLore}`} sx={getOpponentNumberStyle()}>
                            {opponentLore ?? 0}
                            {opponentChangeValue && (
                                <Box sx={getChangeValueStyle(opponentChangeValue > 0)}>
                                    {opponentChangeValue > 0 ? `+${opponentChangeValue}` : opponentChangeValue}
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box sx={styles.playerRow}>
                <Box sx={styles.loreLayerContent}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {/* <span style={{ color: 'white', fontSize: '1rem' }}>Lore:</span> */}
                        <Box key={`player-${playerLore}`} sx={getPlayerNumberStyle()}>
                            {playerLore ?? 0}
                            {playerChangeValue && (
                                <Box sx={getChangeValueStyle(playerChangeValue > 0)}>
                                    {playerChangeValue > 0 ? `+${playerChangeValue}` : playerChangeValue}
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>
                <DeckDiscard trayPlayer={connectedPlayer} />
            </Box>
        </Box>
    );
};

export default LoreCounter;
