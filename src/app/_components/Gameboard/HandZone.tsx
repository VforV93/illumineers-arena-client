'use client';

import React from 'react';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface HandZoneProps {
    cards?: ICardData[];
    isOpponent?: boolean;
    clickDisabled?: boolean;
    cardback: string;
}

export default function HandZone({ 
    cards = [], 
    isOpponent = false, 
    clickDisabled = false,
    cardback
}: HandZoneProps) {
    const theme = useTheme();
    const isXLarge = useMediaQuery(theme.breakpoints.up('xl')); // > 1536px
    const isLarge = useMediaQuery(theme.breakpoints.up('lg')); // > 1280px
    const isMedium = useMediaQuery(theme.breakpoints.up('md')); // > 900px
    const isSmall = useMediaQuery(theme.breakpoints.up('sm')); // > 600px
    const isMobile = useMediaQuery('(max-width: 640px)');
    
    const displayCards = cards.length > 0 ? cards : [];
    const displayCount = displayCards.length;

    const [containerWidth, setContainerWidth] = React.useState(1200);
    const containerRef = React.useRef<HTMLDivElement>(null);
    // Per mano giocatore: in hover la carta si sposta con translateY fino a far poggiare la base sul bordo browser (senza fixed = niente sfarfallio)
    const [hoveredCardIndex, setHoveredCardIndex] = React.useState<number | null>(null);
    const [hoveredCardDeltaY, setHoveredCardDeltaY] = React.useState(0);

    React.useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        };

        updateWidth();
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, []);

    interface CardDimensions {
        width: number;
        height: number;
        scale: number;
        hoverOffset: number;
        topOffset: string;
    }

    // Scale factor for opponent hand (smaller)
    const opponentScale = 0.5;

    // Dynamic card dimensions based on screen size
    const getCardDimensions = (isOpponent: boolean): CardDimensions => {
        if (isMobile) {
            const w = 90; const h = 125;
            return { width: isOpponent ? w * opponentScale : w, height: isOpponent ? h * opponentScale : h, scale: 1, hoverOffset: isOpponent ? 0 : 50, topOffset: isOpponent ? '-14px' : '-10px' };
        }
        if (!isSmall) {
            const w = 100; const h = 140;
            return { width: isOpponent ? w * opponentScale : w, height: isOpponent ? h * opponentScale : h, scale: 1, hoverOffset: isOpponent ? 0 : 60, topOffset: isOpponent ? '-38px' : '-10px' };
        }
        if (!isMedium) {
            const w = 120; const h = 168;
            return { width: isOpponent ? w * opponentScale : w, height: isOpponent ? h * opponentScale : h, scale: 1, hoverOffset: isOpponent ? 0 : 70, topOffset: isOpponent ? '-32px' : '-10px' };
        }
        if (!isLarge) {
            const w = 140; const h = 196;
            return { width: isOpponent ? w * opponentScale : w, height: isOpponent ? h * opponentScale : h, scale: 1, hoverOffset: isOpponent ? 0 : 80, topOffset: isOpponent ? '-38px' : '-10px' };
        }
        const w = 144; const h = 200;
        return { width: isOpponent ? w * opponentScale : w, height: isOpponent ? h * opponentScale : h, scale: 1, hoverOffset: isOpponent ? 0 : 90, topOffset: isOpponent ? '-38px' : '-10px' }; // Desktop
    };

    const cardDimensions = getCardDimensions(isOpponent);

    // Calculate dynamic spacing based on container width and number of cards
    const calculateSpacing = (total: number) => {
        if (total <= 1) return 0;

        const w = cardDimensions.width;
        // Opponent: cards always overlap a bit (spacing < width), like player's fan
        const maxSpacing = isOpponent
            ? w * 0.72  // ~28% overlap
            : (isMobile ? 60 : 100.667);
        const minSpacing = isOpponent
            ? w * 0.5   // at least ~50% overlap when many cards
            : (isMobile ? 30 : 40);

        // Calculate total width needed with max spacing
        const totalWidthNeeded = (total - 1) * maxSpacing + w;

        // Available width (with some padding)
        const availableWidth = containerWidth - 40; // 20px padding on each side

        // If cards fit with max spacing, use it
        if (totalWidthNeeded <= availableWidth) {
            return maxSpacing;
        }

        // Otherwise, calculate spacing to fit all cards
        const calculatedSpacing = (availableWidth - w) / (total - 1);

        // Don't go below minimum spacing
        return Math.max(minSpacing, calculatedSpacing);
    };

    // Calculate card positions for fan layout (like Duels.ink)
    const getCardPosition = (index: number, total: number) => {
        if (total === 0) return { translateX: 0, translateY: 10, rotation: 0 };
        
        const middleIndex = (total - 1) / 2;
        const offsetFromMiddle = index - middleIndex;
        
        // Dynamic spacing between cards
        const baseSpacing = calculateSpacing(total);
        
        // Calculate horizontal offset from center
        const translateX = offsetFromMiddle * baseSpacing;
        
        // Calculate vertical offset using parabolic curve
        // Cards at edges are higher than center
        const normalizedPos = Math.abs(offsetFromMiddle) / Math.max(middleIndex, 1);
        const maxYOffset = isMobile ? 20 : 24.5128; // Max Y offset at edges
        const minYOffset = 10; // Y offset at center
        const translateY = minYOffset + (Math.pow(normalizedPos, 2) * (maxYOffset - minYOffset));
        
        // Calculate rotation (linear from center)
        const maxRotation = 4; // ±4 degrees at edges
        const rotation = (offsetFromMiddle / Math.max(middleIndex, 1)) * maxRotation;
        
        return { translateX, translateY, rotation };
    };

    const styles = {
        handZone: {
            flex: 1,
            minWidth: 0,
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            overflow: 'visible',
            position: 'relative',
            height: '100%',
        },
    cardContainer: (cardDimensions: CardDimensions)=> ({
            position: 'relative',
            // top: cardDimensions.topOffset,
            height: '100%',
            width: '100%',
            display: 'flex',
            alignItems: isOpponent ? 'flex-start' : 'flex-end',
            justifyContent: 'center',
            overflow: 'visible',
        }),
        card: (index: number, card?: ICardData) => {
            const pos = getCardPosition(index, displayCount);
            const hoverOffset = cardDimensions.hoverOffset;
            const isHoveredAtBase = !isOpponent && hoveredCardIndex === index;

            const baseStyle = {
                position: 'absolute' as const,
                top: cardDimensions.topOffset,
                left: '50%',
                marginLeft: `-${cardDimensions.width / 2}px`,
                width: `${cardDimensions.width}px`,
                height: `${cardDimensions.height}px`,
                zIndex: index + 1,
                transformOrigin: isOpponent ? 'center top' : 'center bottom',
                willChange: 'transform',
                opacity: 1,
                transform: `translateX(${pos.translateX}px) translateY(${isOpponent ? -pos.translateY : pos.translateY}px) rotate(${isOpponent ? -pos.rotation : pos.rotation}deg)`,
                transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
                cursor: isOpponent ? 'default' : (card && !card.selectable ? 'not-allowed' : 'pointer'),
            };

            if (isHoveredAtBase) {
                return {
                    ...baseStyle,
                    transform: `translateX(${pos.translateX}px) translateY(${pos.translateY + hoveredCardDeltaY - (isMobile ? 60 : 0)}px) rotate(0deg)`,
                    zIndex: 1000,
                    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.8)',
                };
            }

            return {
                ...baseStyle,
                '&:hover': !isOpponent ? undefined : undefined, // no hover for opponent
            };
        },
        cardBack: (index: number) => {
            const pos = getCardPosition(index, displayCount);
            const hoverOffset = cardDimensions.hoverOffset;
            const isHoveredAtBase = !isOpponent && hoveredCardIndex === index;

            const baseStyle = {
                position: 'absolute' as const,
                top: cardDimensions.topOffset,
                left: '50%',
                marginLeft: `-${cardDimensions.width / 2}px`,
                width: `${cardDimensions.width}px`,
                height: `${cardDimensions.height}px`,
                zIndex: index + 1,
                transformOrigin: isOpponent ? 'center top' : 'center bottom',
                willChange: 'transform',
                opacity: 1,
                transform: `translateX(${pos.translateX}px) translateY(${isOpponent ? -pos.translateY : pos.translateY}px) rotate(${isOpponent ? -pos.rotation : pos.rotation}deg)`,
                backgroundColor: '#1a1a2e',
                border: isOpponent ? '1.5px solid rgba(255, 255, 255, 0.35)' : '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '0.5rem',
                backgroundImage: isOpponent
                    ? 'linear-gradient(145deg, #1e2a4a 0%, #16213e 45%, #0d1b2a 100%)'
                    : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                boxShadow: isOpponent ? '0 2px 8px rgba(0, 0, 0, 0.4)' : undefined,
                transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
                cursor: isOpponent ? 'default' : 'pointer',
            };

            if (isHoveredAtBase) {
                return {
                    ...baseStyle,
                    transform: `translateX(${pos.translateX}px) translateY(${pos.translateY + hoveredCardDeltaY - (isMobile ? 60 : 0)}px) rotate(0deg)`,
                    zIndex: 99,
                    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.8)',
                };
            }

            return {
                ...baseStyle,
                '&:hover': undefined, // no hover for opponent (cardBack is only used for opponent card backs)
            };
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
        opponentCardCount: {
            position: 'absolute',
            left: '50%',
            top: '8px',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 100,
            fontSize: '0.95rem',
            fontWeight: 700,
            color: 'rgba(255, 255, 255, 1)',
            textShadow: '0 1px 3px rgba(0, 0, 0, 0.8), 0 0 1px rgba(0, 0, 0, 1)',
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            px: 1.25,
            py: 0.5,
            borderRadius: '999px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
        },
    };

    // If no cards to display, show placeholder
    if (displayCount === 0) {
        return (
            <Box sx={styles.handZone}>
                <Typography sx={styles.zonePlaceholder}>
                    No cards in hand
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={styles.handZone} ref={containerRef}>
            {isOpponent && displayCount > 0 && (
                <Typography sx={styles.opponentCardCount}>
                    {displayCount} card{displayCount !== 1 ? 's' : ''}
                </Typography>
            )}
            <Box sx={styles.cardContainer(cardDimensions)}>
                {/* Show actual cards if available */}
                {displayCards.length > 0 ? (
                    displayCards.map((card, i) => (
                        <Box
                            key={`hand-card-${i}`}
                            sx={{
                                ...styles.card(i, card),
                                pointerEvents: isOpponent ? 'none' : 'auto',
                            }}
                            onMouseEnter={!isOpponent ? (e) => {
                                setHoveredCardIndex(i);
                                setHoveredCardDeltaY(typeof window !== 'undefined' ? window.innerHeight - e.currentTarget.getBoundingClientRect().bottom : 0);
                            } : undefined}
                            onMouseLeave={!isOpponent ? () => setHoveredCardIndex(null) : undefined}
                        >
                            <Box sx={{ 
                                width: '100%', 
                                height: '100%',
                                pointerEvents: 'auto', // allow hover/click on GameCard so the info "i" icon is visible and clickable
                            }}>
                                <GameCard card={card} disabled={clickDisabled} cardback={cardback} />
                            </Box>
                        </Box>
                    ))
                ) : (
                    // Show card backs for opponent or when cards are not provided
                    Array.from({ length: displayCount }).map((_, i) => (
                        <Box
                            key={`hand-cardback-${i}`}
                            sx={{ ...styles.cardBack(i), pointerEvents: isOpponent ? 'none' : 'auto' }}
                            onMouseEnter={!isOpponent ? (e) => {
                                setHoveredCardIndex(i);
                                setHoveredCardDeltaY(typeof window !== 'undefined' ? window.innerHeight - e.currentTarget.getBoundingClientRect().bottom : 0);
                            } : undefined}
                            onMouseLeave={!isOpponent ? () => setHoveredCardIndex(null) : undefined}
                        />
                    ))
                )}
            </Box>
        </Box>
    );
}
