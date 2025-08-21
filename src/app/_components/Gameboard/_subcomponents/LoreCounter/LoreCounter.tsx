import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { IBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { debugBorder } from '@/app/_utils/debug';
import DeckDiscard from '../PlayerTray/DeckDiscard';

interface AnimationItem {
    id: number;
    value: number;
    type: 'increment' | 'decrement';
}

const LoreCounter: React.FC = ({
}) => {
    const { gameState, connectedPlayer, getOpponent } = useGame();
    const [prevPlayerLore, setPrevPlayerLore] = useState(0);
    const [prevOpponentLore, setPrevOpponentLore] = useState(0);
    const [playerAnimations, setPlayerAnimations] = useState<AnimationItem[]>([]);
    const [opponentAnimations, setOpponentAnimations] = useState<AnimationItem[]>([]);
    const animationIdRef = useRef(0);

    const playerLore = gameState.players[connectedPlayer].lore;
    const opponentPlayer = getOpponent(connectedPlayer);
    const opponentLore = gameState.players[opponentPlayer].lore;

    // Track lore changes and create new animations
    useEffect(() => {
        if (prevPlayerLore !== 0 && playerLore !== prevPlayerLore) {
            const change = playerLore - prevPlayerLore;
            const animationType = change > 0 ? 'increment' : 'decrement';
            const newAnimation: AnimationItem = {
                id: animationIdRef.current++,
                value: change,
                type: animationType
            };
            
            setPlayerAnimations(prev => [...prev, newAnimation]);
            
            // Remove animation after it completes
            setTimeout(() => {
                setPlayerAnimations(prev => prev.filter(anim => anim.id !== newAnimation.id));
            }, 1500);
        }
        setPrevPlayerLore(playerLore);
    }, [playerLore, prevPlayerLore]);

    useEffect(() => {
        if (prevOpponentLore !== 0 && opponentLore !== prevOpponentLore) {
            const change = opponentLore - prevOpponentLore;
            const animationType = change > 0 ? 'increment' : 'decrement';
            const newAnimation: AnimationItem = {
                id: animationIdRef.current++,
                value: change,
                type: animationType
            };
            
            setOpponentAnimations(prev => [...prev, newAnimation]);
            
            // Remove animation after it completes
            setTimeout(() => {
                setOpponentAnimations(prev => prev.filter(anim => anim.id !== newAnimation.id));
            }, 1500);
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
            height: 'calc(50vh - min(5vh, 50px))',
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
            height: 'calc(50vh + min(5vh, 50px))',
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
        },
        loreLayerContent: {
            height: 'auto',
            width: '100%',
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
        },
    }

    // CSS for smooth animations
    const animationStyles = `
        @keyframes floatUp {
            0% {
                opacity: 1;
                transform: translate(-100%, 100%) scale(1);
            }
            100% {
                opacity: 0;
                transform: translate(-100%, -100%) scale(1.2);
            }
        }

        .score-change {
            position: absolute;
            left: 100%;
            font-size: 1rem;
            font-weight: bold;
            opacity: 0;
            animation: floatUp 1.5s ease-out forwards;
            pointer-events: none;
            z-index: 10;
        }

        .score-change.increment {
            color: lime;
            text-shadow: 0 0 8px rgba(0, 255, 0, 0.6);
        }

        .score-change.decrement {
            color: red;
            text-shadow: 0 0 8px rgba(255, 0, 0, 0.6);
        }
    `;

    const getPlayerNumberStyle = () => {
        return styles.number;
    };

    const getOpponentNumberStyle = () => {
        return styles.number;
    };

    return (
        <>
            <style>{animationStyles}</style>
            <Box sx={styles.container}>
                <Box sx={styles.opponentRow}>
                    <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                    <Box sx={styles.loreLayerContent}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', position: 'relative' }}>
                            <Box key={`opponent-${opponentLore}`} sx={getOpponentNumberStyle()}>
                                {opponentLore ?? 0}
                            </Box>
                            {opponentAnimations.map((animation) => (
                                <div 
                                    key={animation.id}
                                    className={`score-change ${animation.type}`}
                                    style={{ top: '-20px' }}
                                >
                                    {animation.value > 0 ? `+${animation.value}` : animation.value}
                                </div>
                            ))}
                        </Box>
                    </Box>
                </Box>
                <Box sx={styles.playerRow}>
                    <Box sx={styles.loreLayerContent}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', position: 'relative' }}>
                            <Box key={`player-${playerLore}`} sx={getPlayerNumberStyle()}>
                                {playerLore ?? 0}
                            </Box>
                            {playerAnimations.map((animation) => (
                                <div 
                                    key={animation.id}
                                    className={`score-change ${animation.type}`}
                                    style={{ top: '-20px' }}
                                >
                                    {animation.value > 0 ? `+${animation.value}` : animation.value}
                                </div>
                            ))}
                        </Box>
                    </Box>
                    <DeckDiscard trayPlayer={connectedPlayer} />
                </Box>
            </Box>
        </>
    );
};

export default LoreCounter;
