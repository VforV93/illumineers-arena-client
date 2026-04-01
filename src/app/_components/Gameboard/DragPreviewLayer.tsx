'use client';

import React from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useDragLayer, useDrop, type XYCoord } from 'react-dnd';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { ChallengeArrow, DropActionIcon } from '@/app/_components/Gameboard/_subcomponents/gameboardSvgs';
import { useDragArrow } from '@/app/_contexts/DragArrow.context';
import { useDropHighlight } from '@/app/_contexts/DropHighlight.context';
import { useMediaQuery } from '@mui/material';
import { useScreenOrientation } from '@/app/_utils/useScreenOrientation';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';

const CARD_ASPECT_CHARACTER = 1 ;
const DEFAULT_LOCATION_WIDTH_RATIO = 220 / 120; // location cards are wider

const isTouchDevice = () =>
    typeof window !== 'undefined' &&
    ('ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-expect-error legacy IE/Edge
        navigator.msMaxTouchPoints > 0);
function getTranslate(clientOffset: XYCoord | null, width: number, height: number): { x: number; y: number } | null {
    if (!clientOffset) return null;
    const { x, y } = clientOffset;
    return {
        x: x - width / 2,
        y: y - height / 2,
    };
}

const MotionDiv = motion.div;

export default function DragPreviewLayer() {
    // Mirror the same sizing logic as HandZoneFanScroll
    const { isPortrait } = useScreenOrientation();
    const isLargeXl   = useMediaQuery('(min-width: 1920px), (min-height: 1920px)');
    const isLargeXxl  = useMediaQuery('(min-width: 2560px), (min-height: 2560px)');
    const isLargeXxxl = useMediaQuery('(min-width: 3840px), (min-height: 3840px)');
    const cardWidthBase = isLargeXxxl ? 195 : isLargeXxl ? 175 : isLargeXl ? 140 : 120;
    const HAND_PREVIEW_WIDTH = Math.round(cardWidthBase * (isPortrait ? 0.85 : 1));
    const HAND_PREVIEW_HEIGHT = Math.round(HAND_PREVIEW_WIDTH / CARD_ASPECT_CHARACTER);

    const { targetRect, setTargetRect } = useDragArrow();
    const dropHighlight = useDropHighlight();
    const { item, itemType, isDragging, clientOffset } = useDragLayer((monitor) => ({
        item: monitor.getItem() as { card: ICardData; originRect: DOMRect | null } | null,
        itemType: monitor.getItemType(),
        isDragging: monitor.isDragging(),
        clientOffset: monitor.getClientOffset(),
    }));

    // Global "catch-all" drop target on the document body to work around
    // the HTML5Backend snap-back delay on unsuccessful drops, as suggested in
    // https://github.com/react-dnd/react-dnd/issues/3115.
    const [, bodyDropRef] = useDrop(
        () => ({
            accept: GAME_CARD_DRAG_TYPE,
            drop: () => {
                // No-op: we just want the backend to consider the drop "handled"
                // so that the drag ends immediately even if not over a zone.
                return undefined;
            },
        }),
        [],
    );

    React.useEffect(() => {
        if (typeof document === 'undefined') return;
        bodyDropRef(document.body as unknown as HTMLElement);
        return () => {
            bodyDropRef(null);
        };
    }, [bodyDropRef]);

    // Tracciamo l'offset precedente per ricavare la direzione di movimento
    const prevOffsetRef = React.useRef<XYCoord | null>(null);
    React.useEffect(() => {
        if (clientOffset) {
            prevOffsetRef.current = clientOffset;
        }
    }, [clientOffset]);

    // Clear targetRect when drag ends (drop targets don't clear to avoid race between multiple targets)
    React.useEffect(() => {
        if (!isDragging) {
            setTargetRect(null);
        }
    }, [isDragging, setTargetRect]);

    if (!isDragging || itemType !== GAME_CARD_DRAG_TYPE || !item?.card) {
        return null;
    }

    const SCALE_WHEN_DRAGGING = 0.9;

    const card = item.card;
    const isFromHand = card.zone === 'hand';
    const isLocationCard = card.type === 'location' || card.zone === 'location';

    const originRect = item.originRect;
    let previewWidth: number;
    let previewHeight: number;

    if (!isFromHand && originRect) {
        // Card dragged from in-play zone: match its rendered size (scaled)
        previewWidth = originRect.width * SCALE_WHEN_DRAGGING;
        previewHeight = originRect.height * SCALE_WHEN_DRAGGING;
    } else {
        // Card dragged from hand (or no origin): use breakpoint-aware preview size
        if (isLocationCard) {
            previewWidth = Math.round(HAND_PREVIEW_WIDTH * DEFAULT_LOCATION_WIDTH_RATIO);
            previewHeight = HAND_PREVIEW_HEIGHT;
        } else {
            previewWidth = HAND_PREVIEW_WIDTH;
            previewHeight = HAND_PREVIEW_HEIGHT;
        }
    }

    const rawTranslate = getTranslate(clientOffset, previewWidth, previewHeight);
    if (!rawTranslate || !clientOffset) return null;

    // Per i device touch: ancoriamo il dito al bottom-center della carta
    const baseTranslate =
        isTouchDevice() && typeof window !== 'undefined'
            ? {
                  x: clientOffset.x - previewWidth / 4,
                  y: clientOffset.y - previewHeight / 2, // dito sul bordo inferiore
              }
            : rawTranslate;

    const initialTranslate = baseTranslate;
    const translate = baseTranslate;

    // Prospettiva temporanea basata sulla direzione di movimento (delta fra frame)
    let rotateX = 0;
    let rotateY = 0;
    if (clientOffset && prevOffsetRef.current) {
        const dx = clientOffset.x - prevOffsetRef.current.x;
        const dy = clientOffset.y - prevOffsetRef.current.y;
        const maxTilt = 32; // gradi massimi (più forte)
        const factor = 1.0; // quanto reagisce al delta
        rotateY = Math.max(-maxTilt, Math.min(maxTilt, dx * factor));
        rotateX = Math.max(-maxTilt, Math.min(maxTilt, -dy * factor));
    }

    const showChallengeArrow =
        card.zone === 'character' && originRect && targetRect;

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 2000,
                perspective: 900,
            }}
        >
            {showChallengeArrow && (
                <ChallengeArrow fromRect={originRect} toRect={targetRect} />
            )}
            <MotionDiv
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: previewWidth,
                    height: previewHeight,
                    pointerEvents: 'none',
                    transformStyle: 'preserve-3d',
                }}
                initial={{
                    x: initialTranslate.x,
                    y: initialTranslate.y,
                    scale: 1,
                    rotateZ: 2,
                    rotateX,
                    rotateY,
                }}
                animate={{
                    x: translate.x,
                    y: translate.y,
                    scale: 1,
                    rotateZ: 2,
                    rotateX,
                    rotateY,
                }}
                transition={{
                    // Posizione quasi immediata, easing lineare molto breve
                    x: { type: 'tween', duration: 0.02, ease: 'linear' },
                    y: { type: 'tween', duration: 0.02, ease: 'linear' },
                    // Scala/rotazione con una molla leggera
                    scale: { type: 'spring', stiffness: 340, damping: 22, mass: 0.35 },
                    rotateZ: { type: 'spring', stiffness: 340, damping: 22, mass: 0.35 },
                    rotateX: { type: 'spring', stiffness: 260, damping: 24, mass: 0.4 },
                    rotateY: { type: 'spring', stiffness: 260, damping: 24, mass: 0.4 },
                }}
            >
                <Box
                    sx={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '0.5rem',
                        overflow: 'visible',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                    }}
                >
                    {dropHighlight?.highlightedAction && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: -44,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                zIndex: 1,
                            }}
                        >
                            <DropActionIcon action={dropHighlight.highlightedAction} size={36} />
                        </Box>
                    )}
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

