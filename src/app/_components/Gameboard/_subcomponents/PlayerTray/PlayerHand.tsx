import React from 'react';
import { Box } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { IPlayerHandProps } from '@/app/_components/Gameboard/GameboardTypes';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const PlayerHand: React.FC<IPlayerHandProps> = ({ clickDisabled = false, cards = [], isOpponent = false }) => {
    const { connectedPlayer, gameState, getOpponent } = useGame();

    const trayPlayer = isOpponent ? getOpponent(connectedPlayer) : connectedPlayer;
    const playerCardback = gameState?.players[trayPlayer]?.user?.settings?.cardback || '1';

    // 1. Track the container width via ResizeObserver
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = React.useState<number>(0);
    const [hasScroll, setHasScroll] = React.useState<boolean>(false);

    React.useEffect(() => {
        if (!containerRef.current) return;
        const ro = new ResizeObserver((entries) => {
            if (entries[0].contentRect.width) {
                setContainerWidth(entries[0].contentRect.width);
            }
        });
        ro.observe(containerRef.current);
        return () => ro.disconnect();
    }, []);

    // Check if scrolling is needed
    React.useEffect(() => {
        if (containerRef.current) {
            const checkScroll = () => {
                const element = containerRef.current;
                if (element) {
                    const hasHorizontalScroll = element.scrollWidth > element.clientWidth;
                    setHasScroll(hasHorizontalScroll);
                }
            };

            checkScroll();
            // Check again after a short delay to ensure content is rendered
            const timer = setTimeout(checkScroll, 100);
            return () => clearTimeout(timer);
        }
    }, [cards, containerWidth]);

    // Handle wheel event with passive: false to allow preventDefault
    React.useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleWheel = (e: WheelEvent) => {
            // Convert vertical scroll (mouse wheel) to horizontal scroll
            // Also handle horizontal scroll gestures (trackpad)
            const scrollAmount = e.deltaY !== 0 ? e.deltaY : e.deltaX;
            container.scrollLeft += scrollAmount;
            e.preventDefault(); // Prevent default scrolling behavior
        };

        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            container.removeEventListener('wheel', handleWheel);
        };
    }, []);

    const styles = {
        container: {
            // Relative so absolutely-positioned cards can be placed inside.
            position: 'relative',
            width: '100%',
            height: '100%',
            // We'll center the no-overlap layout with flex, but conditionally:
            overflow: 'visible hidden',
            mask: hasScroll ? 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)' : 'none',
            WebkitMask: hasScroll ? 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)' : 'none',
            zIndex: isOpponent ? 50 : 101,
        },
        cardContainer: {
            display: 'flex',
            gap: '6px',
            width: 'fit-content',
            margin: '0 auto',
            height: '100%',
        },
        card: (card: ICardData) => ({
            position: 'relative',
            zIndex: 100,
            width: 'auto',
            borderRadius: '0.5rem',
            height: isOpponent ? '90%' : '80%',
            cursor: (!card.selectable) ? 'not-allowed' : 'default',
            aspectRatio: '1 / 1.4',
            transition: 'transform 0.1s ease-in-out',
            top: isOpponent ? '-20%' : '20%',
            transform: (card.selected && card.zone === 'hand') ? 'translateY(-15%)' : 'none',
            '&:hover': {
                // transform: (allowHover && card.selectable) ? 'translateY(-15%) scale(1.5)' : 'scale(1.5)',
                transform: 'scale(1.5)',
                zIndex: 1000,
                boxShadow: '0 0 10px 0 rgba(0, 0, 0, 0.5)',
            },
        })
    };

    return (
        <Box ref={containerRef} sx={styles.container}>
            {/* NO OVERLAP SCENARIO */}

            <Box sx={styles.cardContainer}>
                {/* Fake card before for spacing */}
                <Box
                    sx={{
                        width: '64px', // Half of the zoomed card width (128px * 0.5)
                        height: '100%',
                        flexShrink: 0,
                        opacity: 0, // Invisible but takes up space
                    }}
                />

                {cards.map((card, i) => (
                    <Box
                        key={`${connectedPlayer}-hand-${i}`}
                        sx={styles.card(card)}>
                        <GameCard card={card} disabled={clickDisabled} cardback={playerCardback} />
                    </Box>
                ))}

                {/* Fake card after for spacing */}
                <Box
                    sx={{
                        width: '64px', // Half of the zoomed card width (128px * 0.5)
                        height: '100%',
                        flexShrink: 0,
                        opacity: 0, // Invisible but takes up space
                    }}
                />
            </Box>
        </Box>
    );
};

export default PlayerHand;