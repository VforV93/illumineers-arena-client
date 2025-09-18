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

const PlayBoard: React.FC<IPlayBoardProps> = () => {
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

    const styles = {
        mainBoxStyle: {
            position: 'relative',
            height: '100%',
            width: '100%',
            overflow: 'hidden',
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
                        characters={displayOpponentCharacters.filter((card) => card.parentLocationId === undefined)}
                        items={displayOpponentItems}
                        locations={displayOpponentLocations.filter((card) => (card.charactersInIds ?? []).length === 0)}
                        newShiftedParentIds={newShiftedParentIds}
                        locationsGrouped={opponentLocationsGrouped}
                    />
                </Box>
                <MessageBox />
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
                        characters={displayPlayerCharacters.filter((card) => card.parentLocationId === undefined)}
                        items={displayPlayerItems}
                        locations={displayPlayerLocations.filter((card) => (card.charactersInIds ?? []).length === 0)}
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