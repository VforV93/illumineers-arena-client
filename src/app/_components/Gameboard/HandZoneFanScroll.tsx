'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';
import { useDragLayer } from 'react-dnd';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { useBreakpointName } from '@/app/_components/Gameboard/_subcomponents/useBreakpointName';
import { useHandCardWidth } from '@/app/_utils/useHandCardWidth';

interface HandZoneProps {
    cards?: ICardData[];
    isOpponent?: boolean;
    clickDisabled?: boolean;
    cardback: string;
    compactSize?: boolean; // For mobile: smaller cards for opponent
}

const CARD_ASPECT = 1 / 1.4;
const OPPONENT_CARD_WIDTH_COMPACT = 35; // Smaller size for mobile
const FAN_PADDING = 24;
const FAN_MAX_ROTATION = 5;
const FAN_EDGE_LIFT = 0;
const HOVER_SCALE = 1.2;
const HOVER_LIFT_PX = 60;
const NEARBY_OPACITY = 0.9;
const FAR_OPACITY = 0.35;
const NEARBY_SCALE = 1.02;
const FAR_SCALE = 0.82;
const FADE_DISTANCE = 3;
/** Spostamento orizzontale (px) applicato solo alle carte successive a quella in hover */
const SHIFT_AFTER_SELECTED = 28;
/** Dopo questo slop (px) decidiamo scroll orizzontale vs drag (verticale / verso l’alto). */
const HAND_TOUCH_GESTURE_SLOP = 8;
/** Movimento verso l’alto (px): basta poco per armare il drag verso il campo. */
const HAND_DRAG_ARM_UP_PX = 6;

function HandZoneFanScroll({
    cards = [],
    isOpponent = false,
    clickDisabled = false,
    cardback,
    compactSize = false,
}: HandZoneProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [touchLiftIndex, setTouchLiftIndex] = useState<number | null>(null);
    const [pinnedUuid, setPinnedUuid] = useState<string | null>(null);
    /** Solo per forzare re-render dopo arm (touchAction / canDrag); la verità è in handDragArmUuidRef. */
    const [, setHandDragArmRenderTick] = useState(0);
    const [containerWidth, setContainerWidth] = useState(0);
    const coarsePointer = useMediaQuery('(pointer: coarse)');
    const breakpoint = useBreakpointName();
    const CARD_WIDTH = useHandCardWidth();
    const OPPONENT_CARD_WIDTH = breakpoint === 'xxxl' ? 112 : breakpoint === 'xxl' ? 96 : 70;
    const FAN_STEP = CARD_WIDTH/2;
    const FAN_STEP_HOVER = CARD_WIDTH/2;
    const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
    const lastTouchXRef = useRef<number | null>(null);
    const gestureAxisRef = useRef<'undecided' | 'horizontal' | 'vertical'>('undecided');
    const activeLiftIndexRef = useRef<number | null>(null);
    /** Aggiornato in sync prima del TouchBackend su document, così canDrag è subito vero nello stesso touchmove. */
    const handDragArmUuidRef = useRef<string | null>(null);
    const isDraggingRef = useRef(false);
    const wasDraggingForHandTouchRef = useRef(false);
    // Stable refs so the selector returns the same object when value unchanged (avoids extra re-renders).
    const resultWhenDragging = useRef({ isAnyCardDragging: true as const });
    const resultWhenNotDragging = useRef({ isAnyCardDragging: false as const });
    const { isAnyCardDragging } = useDragLayer((monitor) =>
        monitor.isDragging() ? resultWhenDragging.current : resultWhenNotDragging.current
    );
    const wasDraggingRef = useRef(false);
    const ignoreHoverUntilMouseMoveRef = useRef(false);

    isDraggingRef.current = isAnyCardDragging;

    useEffect(() => {
        if (wasDraggingForHandTouchRef.current && !isAnyCardDragging) {
            handDragArmUuidRef.current = null;
            setTouchLiftIndex(null);
            gestureAxisRef.current = 'undecided';
            activeLiftIndexRef.current = null;
            setHandDragArmRenderTick((t) => t + 1);
        }
        wasDraggingForHandTouchRef.current = isAnyCardDragging;
    }, [isAnyCardDragging]);

    useEffect(() => {
        if (!coarsePointer || isOpponent) return;
        const onTouchEnd = () => {
            queueMicrotask(() => {
                if (!isDraggingRef.current) {
                    handDragArmUuidRef.current = null;
                    setTouchLiftIndex(null);
                    gestureAxisRef.current = 'undecided';
                    activeLiftIndexRef.current = null;
                    setHandDragArmRenderTick((t) => t + 1);
                }
            });
        };
        document.addEventListener('touchend', onTouchEnd);
        document.addEventListener('touchcancel', onTouchEnd);
        return () => {
            document.removeEventListener('touchend', onTouchEnd);
            document.removeEventListener('touchcancel', onTouchEnd);
        };
    }, [coarsePointer, isOpponent]);

    const n = cards.length;
    const displayCards = n > 0 ? cards : [];
    // Derive the current index from the pinned UUID so index shifts (e.g. after playing a card) never stale-pin a different card.
    const pinnedIndex = pinnedUuid !== null ? displayCards.findIndex((c) => c.uuid === pinnedUuid) : null;
    const cardHeight = CARD_WIDTH / CARD_ASPECT;
    // Hover/touch determines the fan spread. pinnedIndex is handled independently via
    // isPinned on FanCardInScroll so both the pinned card and a hovered card can be
    // lifted simultaneously without blocking normal scroll-and-hover behaviour.
    const liftIndex = hoveredIndex ?? touchLiftIndex;
    const showFullIndex = liftIndex !== null;

    const trackWidth = useMemo(() => {
        if (n <= 0) return 0;
        return (n - 1) * FAN_STEP + CARD_WIDTH + 2 * FAN_PADDING;
    }, [n]);

    const needsScroll = trackWidth > containerWidth && containerWidth > 0;

    React.useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        };

        updateWidth();
        const resizeObserver = new ResizeObserver(updateWidth);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }

        window.addEventListener('resize', updateWidth);
        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateWidth);
        };
    }, []);

    React.useEffect(() => {
        if (isAnyCardDragging) {
            ignoreHoverUntilMouseMoveRef.current = true;
            setHoveredIndex(null);
        } else if (wasDraggingRef.current && typeof window !== 'undefined') {
            ignoreHoverUntilMouseMoveRef.current = true;
            setHoveredIndex(null);

            const unlockHover = () => {
                ignoreHoverUntilMouseMoveRef.current = false;
            };

            window.addEventListener('mousemove', unlockHover, { once: true });
            wasDraggingRef.current = isAnyCardDragging;

            return () => {
                window.removeEventListener('mousemove', unlockHover);
            };
        }

        wasDraggingRef.current = isAnyCardDragging;
    }, [isAnyCardDragging]);

    // Clear pinnedUuid if the pinned card has left the hand (e.g. was played).
    // Also suppress hover so the fan reflow doesn't lift the card that slides under the cursor.
    React.useEffect(() => {
        if (pinnedUuid === null || displayCards.some((c) => c.uuid === pinnedUuid)) return;
        setPinnedUuid(null);
        setHoveredIndex(null);
        ignoreHoverUntilMouseMoveRef.current = true;
        if (typeof window === 'undefined') return;
        const unlockHover = () => {
            ignoreHoverUntilMouseMoveRef.current = false;
        };
        window.addEventListener('mousemove', unlockHover, { once: true });
        return () => {
            window.removeEventListener('mousemove', unlockHover);
            ignoreHoverUntilMouseMoveRef.current = false;
        };
    }, [displayCards.length, pinnedUuid]);

    const fanHeight = useMemo(() => {
        return Math.ceil(cardHeight * HOVER_SCALE) + HOVER_LIFT_PX;
    }, [cardHeight]);

    const getFanPosition = (index: number, spreadOnHover: boolean) => {
        if (n <= 1) return { translateX: 0, translateY: 0, rotation: 0 };
        const step = spreadOnHover ? FAN_STEP_HOVER : FAN_STEP;
        const middleIndex = (n - 1) / 2;
        const offsetFromMiddle = index - middleIndex;
        const translateX = offsetFromMiddle * step;
        const normalizedPos = Math.abs(offsetFromMiddle) / Math.max(middleIndex, 1);
        const translateY = Math.pow(normalizedPos, 2) * FAN_EDGE_LIFT;
        const rotation = (offsetFromMiddle / Math.max(middleIndex, 1)) * FAN_MAX_ROTATION;
        return { translateX, translateY, rotation };
    };

    if (isOpponent) {
        const oppCardWidth = compactSize ? OPPONENT_CARD_WIDTH_COMPACT : OPPONENT_CARD_WIDTH;
        const oppCardHeight = oppCardWidth / CARD_ASPECT;
        const oppFanStep = compactSize ? 8 : 28;
        const oppFanPadding = compactSize ? 8 : FAN_PADDING;
        const oppTrackWidth = n > 0 ? (n - 1) * oppFanStep + oppCardWidth + 2 * oppFanPadding : 0;
        const oppNeedsScroll = oppTrackWidth > containerWidth && containerWidth > 0;
        const oppFanHeight = compactSize ? Math.ceil(oppCardHeight) + 4 : Math.ceil(oppCardHeight) + 8;

        return (
            <Box
                ref={containerRef}
                sx={{
                    position: 'relative',
                    width: '100%',
                    minHeight: oppFanHeight,
                    overflow: 'visible',
                }}
            >
                {displayCards.length > 0 && (
                    <Box
                        sx={{
                            position: 'relative',
                            overflowX: oppNeedsScroll ? 'auto' : 'visible',
                            overflowY: 'visible',
                            width: '100%',
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: oppNeedsScroll ? 'flex-start' : 'center',
                            '&::-webkit-scrollbar': { height: 4 },
                            '&::-webkit-scrollbar-thumb': { borderRadius: 2, bgcolor: 'action.selected' },
                        }}
                    >
                        <Box
                            component={motion.div}
                            layout
                            sx={{
                                position: 'relative',
                                minWidth: oppTrackWidth,
                                width: oppTrackWidth,
                                height: oppFanHeight,
                            }}
                        >
                            {displayCards.map((card, index) => {
                                const middleIndex = (n - 1) / 2;
                                const offsetFromMiddle = index - middleIndex;
                                const translateX = offsetFromMiddle * oppFanStep;
                                const normalizedPos = Math.abs(offsetFromMiddle) / Math.max(middleIndex, 1);
                                const translateY = Math.pow(normalizedPos, 2) * FAN_EDGE_LIFT;
                                const oppMaxRotation = compactSize ? 2.5 : FAN_MAX_ROTATION;
                                // Rotation inverted so fan opens downward (opponent holds from above, cards spread down toward player)
                                const rotation = -(offsetFromMiddle / Math.max(middleIndex, 1)) * oppMaxRotation;
                                const liftY = compactSize ? -6 : -20;
                                return (
                                    <motion.div
                                        key={index}
                                        layout
                                        initial={false}
                                        style={{
                                            position: 'absolute',
                                            left: '50%',
                                            top: '-20%',
                                            marginLeft: -(oppCardWidth / 2) + translateX,
                                            width: oppCardWidth,
                                            height: oppCardHeight,
                                            transformOrigin: 'top center',
                                            zIndex: index + 1,
                                        }}
                                        animate={{
                                            // Slightly lift cards towards the opponent (upwards on screen)
                                            y: translateY + liftY,
                                            rotate: rotation,
                                        }}
                                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                    >
                                        <Box
                                            sx={{
                                                width: '100%',
                                                height: '100%',
                                                borderRadius: '6px',
                                                overflow: 'hidden',
                                                boxShadow: 1,
                                                backgroundImage: `url(${s3URLByCard(card, CardStyle.Plain, cardback)})`,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center',
                                                // Mirror cardback on Y axis (flip top/bottom)
                                                transform: 'scaleY(-1)',
                                            }}
                                        />
                                    </motion.div>
                                );
                            })}
                        </Box>
                    </Box>
                )}
                <Typography
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        top: compactSize ? '4px' : '8px',
                        transform: 'translateX(-50%)',
                        pointerEvents: 'none',
                        zIndex: 50,
                        fontSize: '1rem',
                        fontWeight: 700,
                        color: 'rgba(255, 255, 255, 1)',
                        textShadow: '0 1px 3px rgba(0, 0, 0, 0.8), 0 0 1px rgba(0, 0, 0, 1)',
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        px: compactSize ? 0.75 : 1.25,
                        py: compactSize ? 0.25 : 0.5,
                        borderRadius: '999px',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                    }}
                >
                    {n} card{n !== 1 ? 's' : ''}
                </Typography>
            </Box>
        );
    }

    /** Indice della carta il cui centro è più vicino alla coordinata X nel contenuto scrollabile. */
    const indexUnderClientX = (clientX: number) => {
        const scrollEl = scrollRef.current;
        if (!scrollEl || n <= 0) return 0;
        const sr = scrollEl.getBoundingClientRect();
        const xInContent = clientX - sr.left + scrollEl.scrollLeft;
        const useHoverStep = activeLiftIndexRef.current !== null;
        const step = useHoverStep ? FAN_STEP_HOVER : FAN_STEP;
        const middleIndex = (n - 1) / 2;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < n; i++) {
            const translateX = (i - middleIndex) * step;
            const cardCenterX = trackWidth / 2 + translateX;
            const d = Math.abs(xInContent - cardCenterX);
            if (d < bestDist) {
                bestDist = d;
                best = i;
            }
        }
        return best;
    };

    const armCardAtLiftIndex = () => {
        const li = activeLiftIndexRef.current;
        if (li == null || li < 0 || li >= displayCards.length) return;
        const uuid = displayCards[li].uuid;
        // Set ref synchronously so canDrag reads true in the same touchmove event cycle
        // (react-dnd TouchBackend fires its document listener after this component handler).
        // The re-render is async — only needed to propagate isArmed to FanCardInScroll.
        handDragArmUuidRef.current = uuid;
        setHandDragArmRenderTick((t) => t + 1);
    };

    const coarseHandTouchHandlers = (index: number) => {
        if (!coarsePointer) return undefined;
        return {
            onTouchStart: (e: React.TouchEvent) => {
                const t = e.touches[0];
                if (!t) return;
                gestureAxisRef.current = 'undecided';
                touchStartPosRef.current = { x: t.clientX, y: t.clientY };
                lastTouchXRef.current = t.clientX;
                activeLiftIndexRef.current = index;
                setTouchLiftIndex(index);
                handDragArmUuidRef.current = null;
            },
            onTouchMove: (e: React.TouchEvent) => {
                const start = touchStartPosRef.current;
                const t = e.touches[0];
                if (!start || !t) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                const dist = Math.hypot(dx, dy);
                const slop = HAND_TOUCH_GESTURE_SLOP;

                if (gestureAxisRef.current === 'undecided' && dist >= slop) {
                    if (dy < -HAND_DRAG_ARM_UP_PX) {
                        gestureAxisRef.current = 'vertical';
                        armCardAtLiftIndex();
                    } else if (Math.abs(dx) > Math.abs(dy)) {
                        gestureAxisRef.current = 'horizontal';
                        lastTouchXRef.current = t.clientX;
                    } else if (dy <= 0) {
                        gestureAxisRef.current = 'vertical';
                        armCardAtLiftIndex();
                    } else {
                        gestureAxisRef.current = 'horizontal';
                        lastTouchXRef.current = t.clientX;
                    }
                }

                if (gestureAxisRef.current === 'horizontal') {
                    // Manually drive scrollLeft so iOS scroll works despite pointer-events:none on scrollRef
                    if (scrollRef.current && needsScroll && lastTouchXRef.current !== null) {
                        scrollRef.current.scrollLeft += lastTouchXRef.current - t.clientX;
                    }
                    lastTouchXRef.current = t.clientX;

                    const next = indexUnderClientX(t.clientX);
                    if (next !== activeLiftIndexRef.current) {
                        activeLiftIndexRef.current = next;
                        setTouchLiftIndex(next);
                    }
                }
            },
            onTouchEnd: () => {
                gestureAxisRef.current = 'undecided';
                touchStartPosRef.current = null;
                lastTouchXRef.current = null;
            },
        };
    };

    if (displayCards.length === 0) {
        return (
            <Box
                ref={containerRef}
                sx={{
                    minHeight: fanHeight,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    No cards in hand
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            ref={containerRef}
            sx={{
                position: 'relative',
                width: '100%',
                top: -(cardHeight/2),
                minHeight: fanHeight + (cardHeight/2),
                overflow: 'visible',
                touchAction: 'pan-x',
                pointerEvents: 'none', // let clicks pass through overlap above (e.g. ItemsZone)
            }}
        >
            <Box
                ref={scrollRef}
                sx={{
                    pointerEvents: 'none', // don't block ItemsZone; only cards get events below
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: needsScroll ? 'flex-start' : 'center', // center when no scroll needed, left-align when scrolling
                    scrollBehavior: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    '&::-webkit-scrollbar': { height: 6 },
                    '&::-webkit-scrollbar-thumb': { borderRadius: 3, bgcolor: 'action.selected' },
                }}
            >
                <Box
                    component={motion.div}
                    layout
                    sx={{
                        position: 'relative',
                        minWidth: trackWidth,
                        width: trackWidth,
                        height: fanHeight,
                        pointerEvents: 'none', // empty track area passes through to ItemsZone
                    }}
                >
                    {(() => {
                        // Read the ref during render (after setHandDragArmRenderTick triggers re-render)
                        // so FanCardInScroll owns touchAction at a single DOM level.
                        const armedUuid = coarsePointer ? handDragArmUuidRef.current : null;
                        return displayCards.map((card, index) => {
                            const pos = getFanPosition(index, showFullIndex);
                            const isHighlighted = showFullIndex && liftIndex === index;
                            const distanceFromHovered =
                                showFullIndex && liftIndex !== null ? Math.abs(index - liftIndex) : null;
                            const extraShift =
                                showFullIndex && liftIndex !== null && index > liftIndex
                                    ? SHIFT_AFTER_SELECTED
                                    : 0;
                            return (
                                <FanCardInScroll
                                    key={card.uuid}
                                    index={index}
                                    cardWidth={CARD_WIDTH}
                                    cardHeight={cardHeight}
                                    translateX={pos.translateX + extraShift}
                                    translateY={pos.translateY}
                                    rotation={pos.rotation}
                                    isHighlighted={isHighlighted}
                                    isPinned={pinnedIndex === index}
                                    isArmed={armedUuid === card.uuid}
                                    distanceFromHovered={distanceFromHovered}
                                    n={n}
                                    onMouseEnter={() => {
                                        if (!ignoreHoverUntilMouseMoveRef.current) {
                                            setHoveredIndex(index);
                                        }
                                    }}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    needsHorizontalScroll={needsScroll}
                                    onWheelScroll={(delta) =>
                                        scrollRef.current?.scrollBy({ left: delta, behavior: 'auto' })
                                    }
                                    coarseHandTouch={coarseHandTouchHandlers(index)}
                                >
                                    <GameCard
                                        card={card}
                                        cardback={cardback}
                                        disabled={clickDisabled}
                                        handDragArmUuidRef={
                                            coarsePointer ? handDragArmUuidRef : undefined
                                        }
                                        onActionPanelChange={(open: boolean) => {
                                            if (open) {
                                                setPinnedUuid(card.uuid);
                                            } else {
                                                setPinnedUuid(null);
                                                // Suppress hover so the fan reflow after closing the panel doesn't
                                                // immediately lift the card that slides under the cursor.
                                                setHoveredIndex(null);
                                                ignoreHoverUntilMouseMoveRef.current = true;
                                                if (typeof window !== 'undefined') {
                                                    window.addEventListener('mousemove', () => {
                                                        ignoreHoverUntilMouseMoveRef.current = false;
                                                    }, { once: true });
                                                }
                                            }
                                        }}
                                    />
                                </FanCardInScroll>
                            );
                        });
                    })()}
                </Box>
            </Box>
        </Box>
    );
}

export default React.memo(HandZoneFanScroll);

function getFadeStyle(distanceFromHovered: number | null) {
    if (distanceFromHovered === null) return { opacity: 1, scale: 1 };
    if (distanceFromHovered === 0) return { opacity: 1, scale: HOVER_SCALE };
    if (distanceFromHovered === 1) return { opacity: NEARBY_OPACITY, scale: NEARBY_SCALE };
    if (distanceFromHovered >= FADE_DISTANCE) return { opacity: FAR_OPACITY, scale: FAR_SCALE };
    const t = (distanceFromHovered - 1) / (FADE_DISTANCE - 1);
    return {
        opacity: NEARBY_OPACITY + t * (FAR_OPACITY - NEARBY_OPACITY),
        scale: NEARBY_SCALE + t * (FAR_SCALE - NEARBY_SCALE),
    };
}

interface FanCardInScrollProps {
    index: number;
    cardWidth: number;
    cardHeight: number;
    translateX: number;
    translateY: number;
    rotation: number;
    isHighlighted: boolean;
    isPinned?: boolean;
    isArmed?: boolean;
    distanceFromHovered: number | null;
    n: number;
    needsHorizontalScroll?: boolean;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onWheelScroll?: (delta: number) => void;
    coarseHandTouch?: {
        onTouchStart: (e: React.TouchEvent) => void;
        onTouchMove: (e: React.TouchEvent) => void;
        onTouchEnd: () => void;
    };
    children: React.ReactNode;
}

function FanCardInScroll({
    index,
    cardWidth,
    cardHeight,
    translateX,
    translateY,
    rotation,
    isHighlighted,
    isPinned = false,
    isArmed = false,
    distanceFromHovered,
    n,
    needsHorizontalScroll = false,
    onMouseEnter,
    onMouseLeave,
    onWheelScroll,
    coarseHandTouch,
    children,
}: FanCardInScrollProps) {
    const fade = getFadeStyle(distanceFromHovered);
    const baseZIndex = index + 1;
    // Pinned card sits just below an actively hovered card so both can be lifted at once.
    const zIndex = isHighlighted ? 1000 + index : isPinned ? 999 : baseZIndex;
    const cardRef = useRef<HTMLDivElement>(null);
    const wheelOptsRef = useRef({ onWheelScroll, needsHorizontalScroll });
    wheelOptsRef.current = { onWheelScroll, needsHorizontalScroll };

    React.useEffect(() => {
        const el = cardRef.current;
        if (!el) return;
        const handler = (e: WheelEvent) => {
            const { onWheelScroll: wh, needsHorizontalScroll: hs } = wheelOptsRef.current;
            if (!wh) return;
            if (e.deltaX !== 0) {
                e.preventDefault();
                wh(e.deltaX);
                return;
            }
            if (hs && e.deltaY !== 0) {
                e.preventDefault();
                wh(e.deltaY);
            }
        };
        el.addEventListener('wheel', handler, { passive: false });
        return () => el.removeEventListener('wheel', handler);
    }, []);

    return (
        <motion.div
            ref={cardRef}
            layout
            initial={false}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onTouchStart={coarseHandTouch?.onTouchStart}
            onTouchMove={coarseHandTouch?.onTouchMove}
            onTouchEnd={coarseHandTouch?.onTouchEnd}
            style={{
                position: 'absolute',
                left: '50%',
                bottom: 0,
                marginLeft: -(cardWidth / 2) + translateX,
                width: cardWidth,
                height: cardHeight,
                transformOrigin: 'bottom center',
                zIndex: zIndex,
                pointerEvents: 'auto', // only cards capture events; empty hand area passes through
                // Single source of truth for touchAction on coarse-pointer hand cards.
                // isArmed=true → 'none' lets react-dnd claim the gesture;
                // isArmed=false → 'pan-x' lets the scroll container claim horizontal swipes.
                touchAction: isArmed ? 'none' : 'pan-x',
            }}
            animate={{
                y: isHighlighted || isPinned ? -HOVER_LIFT_PX : translateY,
                rotate: isHighlighted || isPinned ? 0 : rotation,
                scale: isHighlighted || isPinned ? HOVER_SCALE : fade.scale,
                // Pinned card stays fully opaque even when another card is hovered nearby.
                opacity: isPinned ? 1 : fade.opacity,
            }}
            transition={{
                type: 'spring',
                stiffness: 320,
                damping: 28,
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '0.5rem',
                    overflow: 'hidden',
                    boxShadow: isHighlighted ? 4 : 1,
                }}
            >
                {children}
            </Box>
        </motion.div>
    );
}
