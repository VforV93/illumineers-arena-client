import React from 'react';
import { Box, Grid2 as Grid } from '@mui/material';
import { debugBorder, isBreakpointOverlayEnabled } from '@/app/_utils/debug';
import { IPlayBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import BreakpointOverlay from './BreakpointOverlay';
import MessageBox from './MessageBox';
import DeckDiscard from './PlayerTray/DeckDiscard';
import LoreCounter from './LoreCounter/LoreCounter';
import PlayerGrid from '../PlayerGrid';
import useHandleCards from './useHandleCards';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { keyframes } from '@mui/system';

const PlayBoard: React.FC<IPlayBoardProps> = ({ isChatFocused }) => {
    // const { isPortrait } = useScreenOrientation();
    const boardRef = React.useRef<HTMLDivElement>(null);

    const { gameState, connectedPlayer, getOpponent } = useGame();

    const opponentPlayer = getOpponent(connectedPlayer);
    const {
        displayPlayerCharacters,
        displayPlayerItems,
        displayPlayerLocations,
        displayOpponentCharacters,
        displayOpponentItems,
        displayOpponentLocations,
        playerLocationsGrouped,
        opponentLocationsGrouped,
        newShiftedParentIds,
    } = useHandleCards({
        gameState,
        connectedPlayer,
        opponentPlayer,
    });

    // Action card animation state
    const [actionCardToAnimate, setActionCardToAnimate] = React.useState<ICardData | null>(null);
    const animationTimeoutRef = React.useRef<number | null>(null);

    // Track previous discard piles to detect changes
    const prevPlayerDiscardRef = React.useRef<ICardData[]>([]);
    const prevOpponentDiscardRef = React.useRef<ICardData[]>([]);

    React.useEffect(() => {
        const currentPlayerDiscard = gameState?.players[connectedPlayer]?.cardPiles['discard'] ?? [];
        const currentOpponentDiscard = gameState?.players[opponentPlayer]?.cardPiles['discard'] ?? [];

        const prevPlayerDiscard = prevPlayerDiscardRef.current;
        const prevOpponentDiscard = prevOpponentDiscardRef.current;

        // Helper to find newly added cards by uuid
        const findNewCards = (prevArr: ICardData[], currArr: ICardData[]) => {
            const prevIds = new Set((prevArr ?? []).map((c) => c.uuid));
            return (currArr ?? []).filter((c) => !prevIds.has(c.uuid));
        };

        const newlyDiscardedPlayer = findNewCards(prevPlayerDiscard, currentPlayerDiscard);
        const newlyDiscardedOpponent = findNewCards(prevOpponentDiscard, currentOpponentDiscard);

        const newlyDiscarded = [...newlyDiscardedPlayer, ...newlyDiscardedOpponent];

        // Prefer the last added action card if multiple
        const lastAction = [...newlyDiscarded].reverse().find((c) => c.type === 'action' || c.printedType === 'action' || (c.types ?? []).includes('action'));

        if (lastAction) {
            setActionCardToAnimate(lastAction);
            if (animationTimeoutRef.current) {
                window.clearTimeout(animationTimeoutRef.current);
            }
            animationTimeoutRef.current = window.setTimeout(() => {
                setActionCardToAnimate(null);
                animationTimeoutRef.current = null;
            }, 3000);
        }

        // Update refs after processing
        prevPlayerDiscardRef.current = currentPlayerDiscard;
        prevOpponentDiscardRef.current = currentOpponentDiscard;

        return () => {
            // no-op
        };
    }, [gameState, connectedPlayer, opponentPlayer]);

    // Portrait mode grid configuration -- far less here as we are dealing with
    // one set of breakpoints (we don't have landscape ones.. yet)
    // const portraitGridTemplateColumns = {
    //     xs: 'repeat(4, 1fr)',      // Small screens: 4 columns
    //     sm: 'repeat(6, 1fr)',      // Small-medium: 6 columns
    //     md: 'repeat(8, 1fr)',      // Medium: 8 columns
    //     lg: 'repeat(10, 1fr)',     // Large: 10 columns
    //     xl: 'repeat(12, 1fr)',     // Extra large: 12 columns
    // };

    // // Landscape mode grid configuration
    // const landscapeGridTemplateColumns = {
    //     xs: 'repeat(6, 1fr)',      // Small screens: 6 columns
    //     sm: 'repeat(8, 1fr)',      // Small-medium: 8 columns
    //     md: 'repeat(8, 1fr)',     // Medium: 10 columns
    //     lg: 'repeat(11, 1fr)',     // Large: 12 columns
    //     xl: 'repeat(14, 1fr)',     // Extra large: 14 columns
    //     xxl: 'repeat(16, 1fr)',    // 2XL: 16 columns
    //     xxxl: 'repeat(18, 1fr)'    // 3XL: 18 columns
    // };

    // Use appropriate grid template based on orientation
    // const responsiveGridTemplateColumns = isPortrait ? portraitGridTemplateColumns : landscapeGridTemplateColumns;

    const actionPop = keyframes({
        '0%': { opacity: 0, transform: 'scale(0.9)' },
        '10%': { opacity: 1, transform: 'scale(1.05)' },
        '20%': { transform: 'scale(1)' },
        '80%': { opacity: 1 },
        '100%': { opacity: 0, transform: 'scale(0.98)' },
    });

    const styles = {
        mainBoxStyle: {
            position: 'relative',
            height: '100%',
            width: '100%',
            overflow: 'hidden',
        },
        actionOverlay: {
            position: 'absolute' as const,
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 1000,
        },
        actionCard: {
            width: '18%',
            aspectRatio: '1 / 1.4',
            backgroundPosition: 'center',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
            opacity: 1,
            transform: 'scale(1)',
            animation: `${actionPop} 3s ease-in-out both`,
        },
        containerStyle: {
            ...debugBorder('green'),
            height: '100%',
            justifyContent: 'space-between',
            display: 'flex',
            flexDirection: 'column',
        },
        playerContainerStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            flexDirection: 'row',
            gap: '0.5rem',
            height: '45%',
        },
        leftSide: {
            ...debugBorder('blue'),
            display: 'flex',
            width: 'min(6%, 128px)',
            flexDirection: 'column',
        },
        loreSpace: {
            flex: '0 0 30%',
            display: 'flex',
        },
        playerDeckStyle: {
            ...debugBorder('blue'),
            width: '100%',
            display: 'flex',
            flex: '0 0 70%',
            borderRadius: '0.5rem',
        },
    };

    return (
        <Box sx={styles.mainBoxStyle} ref={boardRef}>
            {actionCardToAnimate && (
                <Box sx={styles.actionOverlay}>
                    <Box
                        sx={{
                            ...styles.actionCard,
                            backgroundImage: `url(${s3CardImageURL(actionCardToAnimate)})`,
                        }}
                    />
                </Box>
            )}
            <Grid direction="column" sx={styles.containerStyle}>
                <Box sx={styles.playerContainerStyle}>
                    <Box sx={styles.leftSide}>
                        <Box sx={styles.playerDeckStyle}>
                            <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                        </Box>
                        <Box sx={styles.loreSpace}>
                            <LoreCounter player={opponentPlayer} />
                        </Box>
                    </Box>
                    <PlayerGrid
                        characters={displayOpponentCharacters}
                        items={displayOpponentItems}
                        locations={displayOpponentLocations}
                        newShiftedParentIds={newShiftedParentIds}
                        locationsGrouped={opponentLocationsGrouped}
                    />
                </Box>
                <MessageBox isChatFocused={isChatFocused} />
                <Box sx={styles.playerContainerStyle}>
                    <Box sx={styles.leftSide}>
                        <Box sx={styles.loreSpace}>
                            <LoreCounter player={connectedPlayer} />
                        </Box>
                        <Box sx={styles.playerDeckStyle}>
                            <DeckDiscard trayPlayer={connectedPlayer} />
                        </Box>
                    </Box>
                    <PlayerGrid
                        characters={displayPlayerCharacters}
                        items={displayPlayerItems}
                        locations={displayPlayerLocations}
                        newShiftedParentIds={newShiftedParentIds}
                        locationsGrouped={playerLocationsGrouped}
                    />
                </Box>
            </Grid>

            {/* Show BreakpointOverlay when enabled in environment variables */}
            {isBreakpointOverlayEnabled() && <BreakpointOverlay />}
        </Box>
    );
};

export default PlayBoard;