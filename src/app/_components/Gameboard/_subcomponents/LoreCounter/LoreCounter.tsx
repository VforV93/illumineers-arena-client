import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, keyframes, Stack } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { debugBorder } from '@/app/_utils/debug';

interface AnimationItem {
    id: number;
    value: number;
    type: 'increment' | 'decrement';
}

interface ILoreCounterProps {
    player: unknown;
}

const LoreCounter: React.FC<ILoreCounterProps> = ({
    player,
}) => {
    const { gameState } = useGame();
    const [prevPlayerLore, setPrevPlayerLore] = useState(0);
    // const [prevOpponentLore, setPrevOpponentLore] = useState(0);
    // const [playerAnimations, setPlayerAnimations] = useState<AnimationItem[]>([]);
    const [animations, setAnimations] = useState<AnimationItem[]>([]);
    const animationIdRef = useRef(0);

    const playerLore = gameState.players[player as keyof typeof gameState.players].lore;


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

            setAnimations(prev => [...prev, newAnimation]);

            // Remove animation after it completes
            setTimeout(() => {
                setAnimations(prev => prev.filter(anim => anim.id !== newAnimation.id));
            }, 1500);
        }
        setPrevPlayerLore(playerLore);
    }, [playerLore, prevPlayerLore]);


    // ----------------Styles----------------//
    const floatUp = keyframes`
        0% {
            opacity: 1;
            transform: translate(-100%, 100%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-100%, -100%) scale(1.2);
        }
    `;

    const styles = {
        container: {
            ...debugBorder('green'),
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%',
        },
        number: {
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white',
            width: '3rem',
            height: '3rem',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            borderRadius: '0.5rem',
            textAlign: 'center',
            lineHeight: '3rem',
        },
        loreLayerContent: {
            height: '100%',
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
        },
        scoreChange: {
            position: 'absolute',
            left: '100%',
            fontSize: '1rem',
            fontWeight: 'bold',
            opacity: 0,
            animation: `${floatUp} 1.5s ease-out forwards`,
            pointerEvents: 'none',
            zIndex: 10,
            increment: {
                color: 'lime',
                textShadow: '0 0 8px rgba(0, 255, 0, 0.6)',
            },
            decrement: {
                color: 'red',
                textShadow: '0 0 8px rgba(255, 0, 0, 0.6)',
            }
        }
    }

    return (
        <>
            <Box sx={styles.container}>
                <Box sx={styles.loreLayerContent}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', position: 'relative' }}>
                        <Box key={`player-${playerLore}`} sx={styles.number}>
                            {playerLore ?? 0}
                        </Box>
                        {animations.map((animation) => (
                            <Box
                                key={animation.id}
                                sx={{ ...styles.scoreChange, ...styles.scoreChange[animation.type] }}
                                style={{ top: '-20px' }}
                            >
                                {animation.value > 0 ? `+${animation.value}` : animation.value}
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
        </>
    );
};

export default LoreCounter;
