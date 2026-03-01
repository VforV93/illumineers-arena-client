'use client';

import React from 'react';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface HandZoneProps {
    cards?: ICardData[];
    cardCount?: number;
    isOpponent?: boolean;
    clickDisabled?: boolean;
    cardback?: string;
}

export default function HandZone({ 
    cards = [], 
    cardCount, 
    isOpponent = false, 
    clickDisabled = false,
    cardback = '1'
}: HandZoneProps) {
    const theme = useTheme();
    const isXLarge = useMediaQuery(theme.breakpoints.up('xl')); // > 1536px
    const isLarge = useMediaQuery(theme.breakpoints.up('lg')); // > 1280px
    const isMedium = useMediaQuery(theme.breakpoints.up('md')); // > 900px
    const isSmall = useMediaQuery(theme.breakpoints.up('sm')); // > 600px
    const isMobile = useMediaQuery('(max-width: 640px)');
    
    const displayCards = cards.length > 0 ? cards : [];
    const displayCount = cardCount ?? displayCards.length;

    const [containerWidth, setContainerWidth] = React.useState(1200);
    const containerRef = React.useRef<HTMLDivElement>(null);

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

    // Dynamic card dimensions based on screen size
    const getCardDimensions = (isOpponent: boolean): CardDimensions => {
        if (isMobile) return { width: 90, height: 125, scale: 1, hoverOffset: isOpponent ? 0 : 50, topOffset: isOpponent ? '-40px' : '-10px' }; 
        if (!isSmall) return { width: 100, height: 140, scale: 1, hoverOffset: isOpponent ? 0 : 60, topOffset: isOpponent ? '-100px' : '-10px' };
        if (!isMedium) return { width: 120, height: 168, scale: 1, hoverOffset: isOpponent ? 0 : 70, topOffset: isOpponent ? '-75px' : '-10px' };
        if (!isLarge) return { width: 140, height: 196, scale: 1, hoverOffset: isOpponent ? 0 : 80, topOffset: isOpponent ? '-100px' : '-10px' };
        return { width: 144, height: 200, scale: 1, hoverOffset: isOpponent ? 0 : 90, topOffset: isOpponent ? '-100px' : '-10px' }; // Desktop
    };

    const cardDimensions = getCardDimensions(isOpponent);

    // Calculate dynamic spacing based on container width and number of cards
    const calculateSpacing = (total: number) => {
        if (total <= 1) return 0;
        
        // Maximum desired spacing (like Duels.ink)
        const maxSpacing = isMobile ? 60 : 100.667;
        
        // Minimum spacing (cards can overlap)
        const minSpacing = isMobile ? 30 : 40;
        
        // Calculate total width needed with max spacing
        const totalWidthNeeded = (total - 1) * maxSpacing + cardDimensions.width;
        
        // Available width (with some padding)
        const availableWidth = containerWidth - 40; // 20px padding on each side
        
        // If cards fit with max spacing, use it
        if (totalWidthNeeded <= availableWidth) {
            return maxSpacing;
        }
        
        // Otherwise, calculate spacing to fit all cards
        const calculatedSpacing = (availableWidth - cardDimensions.width) / (total - 1);
        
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
            
            return {
                position: 'absolute',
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
                cursor: card && !card.selectable ? 'not-allowed' : 'pointer',
                '&:hover': {
                    // Card becomes straight, lifts up significantly, and scales larger
                    transform: `translateX(${pos.translateX}px) translateY(${isOpponent ? -(pos.translateY + hoverOffset) : (pos.translateY - hoverOffset)}px) rotate(0deg) scale(${cardDimensions.scale})`,
                    zIndex: 1000,
                    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.8)',
                    transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
                },
            };
        },
        cardBack: (index: number) => {
            const pos = getCardPosition(index, displayCount);
            const hoverOffset = cardDimensions.hoverOffset;
            
            return {
                position: 'absolute',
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
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '0.5rem',
                backgroundImage: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
                cursor: 'pointer',
                '&:hover': {
                    transform: `translateX(${pos.translateX}px) translateY(${isOpponent ? -(pos.translateY + hoverOffset) : (pos.translateY - hoverOffset)}px) rotate(0deg) scale(${cardDimensions.scale})`,
                    zIndex: 1000,
                    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.8)',
                },
            };
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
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
            <Box sx={styles.cardContainer(cardDimensions)}>
                {/* Show actual cards if available */}
                {displayCards.length > 0 ? (
                    displayCards.map((card, i) => (
                        <Box
                            key={`hand-card-${i}`}
                            sx={{
                                ...styles.card(i, card),
                                pointerEvents: 'auto',
                            }}
                        >
                            <Box sx={{ 
                                width: '100%', 
                                height: '100%',
                                pointerEvents: 'none', // GameCard doesn't block hover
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
                            sx={styles.cardBack(i)}
                        />
                    ))
                )}
            </Box>
        </Box>
    );
}
