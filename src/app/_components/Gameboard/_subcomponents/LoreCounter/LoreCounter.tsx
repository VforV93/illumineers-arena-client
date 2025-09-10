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
    const [animations, setAnimations] = useState<AnimationItem[]>([]);
    const animationIdRef = useRef(0);

    const playerLore = gameState.players[player as keyof typeof gameState.players].lore;

    useEffect(() => {
        if (playerLore !== prevPlayerLore) {
            const change = playerLore - prevPlayerLore;
            const animationType = change > 0 ? 'increment' : 'decrement';
            const newAnimation: AnimationItem = {
                id: animationIdRef.current++,
                value: change,
                type: animationType
            };

            setAnimations(prev => [...prev, newAnimation]);

            setTimeout(() => {
                setAnimations(prev => prev.filter(anim => anim.id !== newAnimation.id));
            }, 1500);
        }
        setPrevPlayerLore(playerLore);
    }, [playerLore, prevPlayerLore]);

    // ----------------Enhanced Animations----------------//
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
            fontSize: '2rem',
            fontWeight: 'bold',
            color: 'white',
            width: '3rem',
            borderRadius: '0.5rem',
            textAlign: 'center',
            textShadow: '0 0 8px rgba(0, 0, 0, 0.6)',
            // lineHeight: '3rem',
            position: 'relative',
            bottom: '-0.5rem',
            zIndex: 2,
        },
        loreLayerContent: {
            height: '100%',
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'url(\'lorcana/game/Lore.svg\')',
            backgroundPosition: 'center',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            '--d': '400px',
            '--angle': '45deg',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'repeating-linear-gradient(var(--angle), #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080 var(--d))',
                backgroundSize: 'calc(var(--d)/sin(var(--angle))) 100%',
                animation: 'holographic 10s linear infinite reverse',
                mixBlendMode: 'lighten',
                opacity: 0.5,
                borderRadius: 'inherit',
                zIndex: 1,
                maskImage: 'url(\'lorcana/game/Lore.svg\')',
                maskSize: 'contain',
                maskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskImage: 'url(\'lorcana/game/Lore.svg\')',
                WebkitMaskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
            },
            '@keyframes holographic': {
                '0%': {
                    backgroundPosition: 'calc(var(--d)/sin(var(--angle))) 0',
                },
            },
        },
        scoreChange: {
            position: 'absolute',
            top: '-0.5rem',
            left: '100%',
            fontSize: '1.5rem',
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
        },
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
