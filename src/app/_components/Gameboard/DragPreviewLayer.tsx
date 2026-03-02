'use client';

import React from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useDragLayer, type XYCoord } from 'react-dnd';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';

const PREVIEW_WIDTH = 160;
const PREVIEW_HEIGHT = 220;

function getTranslate(clientOffset: XYCoord | null): { x: number; y: number } | null {
    if (!clientOffset) return null;
    const { x, y } = clientOffset;
    return {
        x: x - PREVIEW_WIDTH / 2,
        y: y - PREVIEW_HEIGHT / 2,
    };
}

const MotionDiv = motion.div;

export default function DragPreviewLayer() {
    const { item, itemType, isDragging, clientOffset } = useDragLayer((monitor) => ({
        item: monitor.getItem() as { card: ICardData } | null,
        itemType: monitor.getItemType(),
        isDragging: monitor.isDragging(),
        clientOffset: monitor.getClientOffset(),
    }));

    if (!isDragging || itemType !== GAME_CARD_DRAG_TYPE || !item?.card) {
        return null;
    }

    const translate = getTranslate(clientOffset);
    if (!translate) return null;

    const card = item.card;

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 2000,
            }}
        >
            <MotionDiv
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: PREVIEW_WIDTH,
                    height: PREVIEW_HEIGHT,
                    pointerEvents: 'none',
                }}
                initial={{
                    x: translate.x,
                    y: translate.y,
                    scale: 1.06,
                    rotate: 2,
                }}
                animate={{
                    x: translate.x,
                    y: translate.y,
                    scale: 1.06,
                    rotate: 2,
                }}
                transition={{
                    // Posizione quasi immediata, easing lineare molto breve
                    x: { type: 'tween', duration: 0.02, ease: 'linear' },
                    y: { type: 'tween', duration: 0.02, ease: 'linear' },
                    // Scala/rotazione con una molla leggera
                    scale: { type: 'spring', stiffness: 340, damping: 22, mass: 0.35 },
                    rotate: { type: 'spring', stiffness: 340, damping: 22, mass: 0.35 },
                }}
            >
                <Box
                    sx={{
                        width: 150,
                        maxWidth: '22vw',
                        aspectRatio: '1 / 1',
                        borderRadius: '0.5rem',
                        overflow: 'visible',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                        }}
                    >
                        <GameCard card={card} cardStyle={CardStyle.InPlay} />
                    </Box>
                </Box>
            </MotionDiv>
        </Box>
    );
}

