'use client';

import { Box, Typography, keyframes } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

interface AnimationItem {
    id: number;
    value: number;
    type: 'increment' | 'decrement';
}

interface LoreCounterProps {
    count: number;
    isCompact?: boolean;
    /** When true, this is the opponent's lore counter (no drop target). */
    isOpponent?: boolean;
}

export default function LoreCounter({ count, isCompact = false, isOpponent = false }: LoreCounterProps) {
    const [prevCount, setPrevCount] = useState(count);
    const [animations, setAnimations] = useState<AnimationItem[]>([]);
    const animationIdRef = useRef(0);
    const { connectedPlayer, sendGameMessage, gameState } = useGame();

    const canDropQuest = (item: { card: ICardData }) => {
        if (isOpponent) return false;
        const c = item.card;
        return (
            hasLegalAction(c, CardActionType.Quest) &&
            (c.zone === 'character' || c.zone === 'location') &&
            !!c.questValue &&
            c.selectable &&
            c.controllerId === connectedPlayer &&
            gameState?.players[connectedPlayer]?.promptState?.promptType === 'actionWindow'
        );
    };

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropQuest,
        drop: (item: { card: ICardData }) => {
            if (!canDropQuest(item)) return;
            sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'quest' }]);
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    const showDropHighlight = !isOpponent && isOver && canDrop;

    useEffect(() => {
        if (count !== prevCount) {
            const change = count - prevCount;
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
        setPrevCount(count);
    }, [count, prevCount]);

    const floatUp = keyframes`
        0% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
        100% {
            opacity: 0;
            transform: translateY(-50px) scale(1.2);
        }
    `;

    const styles = {
        loreCounter: {
            width: isCompact ? '50px' : 'auto',
            height: isCompact ? '50px' : 'auto',
            flexShrink: 0,
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            background: 'url(\'lorcana/game/Lore.svg\')',
            backgroundPosition: 'center',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            aspectRatio: isCompact ? '1/1' : '18/25',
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
        countText: {
            margin: 'auto',
            fontSize: isCompact ? '3rem' : '3rem',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0, 0, 0, 0.6)',
            WebkitTextStroke: '5px rgba(0, 0, 0, 0.3)',
            paintOrder: 'stroke fill',
            zIndex: 2,
        },
        animationContainer: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 3,
        },
        scoreChange: {
            position: 'absolute',
            top: '50%',
            left: '50%',
            fontSize: isCompact ? '1.2rem' : '2rem',
            fontWeight: 'bold',
            opacity: 0,
            animation: `${floatUp} 1.5s ease-out forwards`,
            pointerEvents: 'none',
        },
        increment: {
            color: 'lime',
            textShadow: '0 0 8px rgba(0, 255, 0, 0.6)',
        },
        decrement: {
            color: 'red',
            textShadow: '0 0 8px rgba(255, 0, 0, 0.6)',
        }
    };

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.loreCounter,
                showDropHighlight && {
                    outline: '2px solid var(--selection-green)',
                    outlineOffset: '2px',
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                },
            ]}
        >
            <Typography sx={styles.countText}>
                {count}
            </Typography>
            <Box sx={styles.animationContainer}>
                {animations.map((animation) => (
                    <Box
                        key={animation.id}
                        sx={{
                            ...styles.scoreChange,
                            ...(animation.type === 'increment' ? styles.increment : styles.decrement)
                        }}
                    >
                        {animation.value > 0 ? `+${animation.value}` : animation.value}
                    </Box>
                ))}
            </Box>
        </Box>
    );
}
