'use client';

import { Box, Typography, useMediaQuery } from '@mui/material';
import { useState } from 'react';
import GameSidebar from '../_components/Gameboard/GameSidebar';
import LoreCounter from '../_components/Gameboard/LoreCounter';
import InkwellZone from '../_components/Gameboard/InkwellZone';
import HandZone from '../_components/Gameboard/HandZone';
import DiscardPile from '../_components/Gameboard/DiscardPile';
import DeckPile from '../_components/Gameboard/DeckPile';
import ItemsZone from '../_components/Gameboard/ItemsZone';
import PlayZone from '../_components/Gameboard/PlayZone';
import useHandleCards from '../_components/Gameboard/_subcomponents/useHandleCards';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import { useGame } from '../_contexts/Game.context';

export default function GameBoard() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [compactSidebarExpanded, setCompactSidebarExpanded] = useState(false);
    const isCompact = useMediaQuery('(max-width: 1040px)');
    const isMobile = useMediaQuery('(max-width: 640px)');

    const { gameState, connectedPlayer, getOpponent } = useGame();
    const opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';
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
    } = useHandleCards({ gameState, connectedPlayer: connectedPlayer ?? '', opponentPlayer });

    // Guard against null gameState
    if (!gameState || !connectedPlayer || !(connectedPlayer in gameState.players)) {
        return (
            <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100vh',
                backgroundColor: '#0a0a0a',
                color: 'white'
            }}>
                <Typography variant="h5">Loading game...</Typography>
            </Box>
        );
    }

    const playerLore = gameState.players[connectedPlayer]?.lore || 0;
    const opponentLore = gameState.players[opponentPlayer]?.lore || 0;

    const playerCardback = gameState?.players[connectedPlayer]?.user?.settings?.cardback || '1';
    const opponentCardback = gameState?.players[opponentPlayer]?.user?.settings?.cardback || '1';

    const playerHand = gameState.players[connectedPlayer]?.cardPiles?.hand || []
    const opponentHand = gameState.players[opponentPlayer]?.cardPiles?.hand || [];

    const playerInkwell = gameState.players[connectedPlayer]?.cardPiles?.inkwell || [];
    const opponentInkwell = gameState.players[opponentPlayer]?.cardPiles?.inkwell || [];
    const playerAvailableInk = gameState.players[connectedPlayer]?.availableInk ?? 0;
    const opponentAvailableInk = gameState.players[opponentPlayer]?.availableInk ?? 0;
    const playerSelectableInk = playerInkwell.some((item: { selectable?: boolean }) => item.selectable === true);
    const opponentSelectableInk = opponentInkwell.some((item: { selectable?: boolean }) => item.selectable === true);

    const styles = {
        container: {
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            height: '100vh',
            width: '100%',
            overflow: 'hidden',
            backgroundColor: '#0a0a0a',
            color: 'white',
        },
        // Main game area
        mainContent: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            overflow: 'hidden',
            position: 'relative',
        },
        gameGrid: {
            display: 'grid',
            gridTemplateRows: isMobile ? '1fr 1fr 2fr 2fr 1fr 1fr' : '1fr 1fr 2fr 2fr 1fr 1fr',
            height: '100%',
            width: '100%',
            gap: '0.375rem',
            padding: ' 0 0.75rem',
            background: 'linear-gradient(180deg, oklch(0.45 0.14 290) 0%, oklch(0.45 0.14 290) 50%, oklch(0.5 0.12 250) 50%, oklch(0.5 0.12 250) 100%)',
            position: 'relative',
        },
        // Row 1: Opponent hand area
        opponentHandRow: {
            display: 'flex',
            gap: '0.375rem',
            minHeight: 0,
            overflow: 'visible',
        },
        // Row 2: Opponent zones
        opponentZonesRow: {
            display: (isCompact || isMobile) ? 'none' : 'grid',
            gridTemplateColumns: 'auto 0.85fr 1fr',
            gap: '0.375rem',
            minHeight: 0,
        },
        opponentZonesRowCompact: {
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '0.375rem',
            minHeight: 0,
        },
        // Row 5: Player zones
        playerZonesRow: {
            display: (isCompact || isMobile) ? 'none' : 'grid',
            gridTemplateColumns: 'auto 0.85fr 1fr',
            gap: '0.375rem',
            minHeight: 0,
        },
        playerZonesRowCompact: {
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '0.375rem',
            minHeight: 0,
        },
        // Row 6: Player hand area
        playerHandRow: {
            display: 'flex',
            gap: '0.375rem',
            minHeight: 0,
            overflow: 'visible',
        },
        // Compact Sidebar
        compactSidebar: {
            width: '60px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
            position: 'relative',
        },
        compactSidebarTop: {
            padding: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        },
        compactSidebarCenter: {
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.5rem',
        },
        compactSidebarBottom: {
            padding: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        },
        expandButton: {
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(99, 102, 241, 0.3)',
            border: '2px solid rgba(99, 102, 241, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': {
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
                transform: 'scale(1.1)',
            },
        },
        fullPageSidebar: {
            position: 'fixed',
            top: 0,
            right: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
        },
        // Mobile Sidebars (horizontal - minimal)
        mobileSidebarTop: {
            width: '100%',
            height: '60px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
        },
        mobileSidebarBottom: {
            width: '100%',
            height: '60px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.5rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
        },
        mobileExpandButton: {
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(99, 102, 241, 0.3)',
            border: '2px solid rgba(99, 102, 241, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': {
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
                transform: 'scale(1.1)',
            },
        },
    };


    return (
        <Box sx={styles.container}>
            {/* Mobile Sidebar Top (Opponent) - Minimal */}
            {isMobile && (
                <Box sx={styles.mobileSidebarTop}>
                    <LoreCounter count={opponentLore} isCompact />
                    <Box 
                        sx={styles.mobileExpandButton}
                        onClick={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                    >
                        <Typography sx={{ fontSize: '1.25rem' }}>☰</Typography>
                    </Box>
                </Box>
            )}

            {/* Main Game Area */}
            <Box sx={styles.mainContent}>
                <Box sx={styles.gameGrid}>
                    {/* Row 1: Opponent Hand Area */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent sx={{ marginTop: '0.375rem' }} />
                        {(isCompact && !isMobile) && (
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                cardback={opponentCardback}
                                isCompact
                            />
                        )}
                        <HandZone isOpponent cardback={opponentCardback} cards={opponentHand} />
                        <DeckPile cardback={opponentCardback} cardCount={53} sx={{ marginTop: '0.375rem' }} />
                    </Box>

                    {/* Row 2: Opponent Zones */}
                    {(!isCompact && !isMobile) ? (
                        <Box sx={styles.opponentZonesRow}>
                            <LoreCounter count={opponentLore} />
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                selectableInk={opponentSelectableInk}
                                isOpponent
                                cardback={opponentCardback}
                            />
                            <ItemsZone
                                items={displayOpponentItems}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    ) : (
                        <Box sx={styles.opponentZonesRowCompact}>
                            <ItemsZone
                                items={displayOpponentItems}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    )}

                    {/* Row 3: Opponent Field */}
                    <PlayZone
                        isOpponent
                        characters={displayOpponentCharacters}
                        locations={displayOpponentLocations}
                        locationsGrouped={opponentLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {/* Row 4: Player Field */}
                    <PlayZone
                        characters={displayPlayerCharacters}
                        locations={displayPlayerLocations}
                        locationsGrouped={playerLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {/* Row 5: Player Zones */}
                    {(!isCompact && !isMobile) ? (
                        <Box sx={styles.playerZonesRow}>
                            <LoreCounter count={playerLore} />
                            <InkwellZone
                                available={playerAvailableInk}
                                total={playerInkwell.length}
                                cards={playerInkwell}
                                selectableInk={playerSelectableInk}
                                cardback={playerCardback}
                            />
                            <ItemsZone
                                items={displayPlayerItems}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    ) : (
                        <Box sx={styles.playerZonesRowCompact}>
                            <ItemsZone
                                items={displayPlayerItems}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    )}

                    {/* Row 6: Player Hand Area */}
                    <Box sx={styles.playerHandRow}>
                    <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem' }} />
                    {(isCompact && !isMobile) && (
                        <InkwellZone
                            available={playerAvailableInk}
                            total={playerInkwell.length}
                            cards={playerInkwell}
                            selectableInk={playerSelectableInk}
                            cardback={playerCardback}
                            isCompact
                        />
                    )}
                        <HandZone cardback={playerCardback} cards={playerHand} />
                        <DeckPile cardback={playerCardback} cardCount={53} sx={{ marginBottom: '0.375rem' }} />
                    </Box>
                </Box>
            </Box>

            {/* Mobile Sidebar Bottom (Player) - Minimal */}
            {isMobile && (
                <Box sx={styles.mobileSidebarBottom}>
                    <LoreCounter count={playerLore} isCompact />
                    <Box 
                        sx={styles.mobileExpandButton}
                        onClick={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                    >
                        <Typography sx={{ fontSize: '1.25rem' }}>☰</Typography>
                    </Box>
                </Box>
            )}

            <PopupShell sidebarOpen={sidebarOpen} />

            {/* Sidebar on the right */}
            {!isCompact && !isMobile ? (
                <GameSidebar open={sidebarOpen} />
            ) : !isMobile ? (
                <>
                    {/* Compact Sidebar (tablet) */}
                    <Box sx={styles.compactSidebar}>
                        {/* Top - Opponent Lore Counter */}
                        <Box sx={styles.compactSidebarTop}>
                            <LoreCounter count={opponentLore} isCompact />
                        </Box>

                        {/* Center - Expand Button */}
                        <Box sx={styles.compactSidebarCenter}>
                            <Box 
                                sx={styles.expandButton}
                                onClick={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                            >
                                <Typography sx={{ fontSize: '1.25rem' }}>☰</Typography>
                            </Box>
                        </Box>

                        {/* Bottom - Player Lore Counter */}
                        <Box sx={styles.compactSidebarBottom}>
                            <LoreCounter count={playerLore} isCompact />
                        </Box>
                    </Box>

                    {/* Full Page Sidebar Overlay */}
                    {compactSidebarExpanded && (
                        <Box 
                            sx={styles.fullPageSidebar}
                            onClick={() => setCompactSidebarExpanded(false)}
                        >
                            <Box 
                                sx={{ 
                                    width: '100%', 
                                    maxWidth: '400px',
                                    height: '80%',
                                    backgroundColor: '#1a1a1a',
                                    borderRadius: '1rem',
                                    overflow: 'hidden',
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <GameSidebar open={true} />
                            </Box>
                        </Box>
                    )}
                </>
            ) : null}

            {/* Full Page Sidebar Overlay (for mobile and tablet) */}
            {compactSidebarExpanded && (
                <Box 
                    sx={styles.fullPageSidebar}
                    onClick={() => setCompactSidebarExpanded(false)}
                >
                    <Box 
                        sx={{ 
                            width: '100%', 
                            maxWidth: '400px',
                            height: '80%',
                            backgroundColor: '#1a1a1a',
                            borderRadius: '1rem',
                            overflow: 'hidden',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <GameSidebar open={true} />
                    </Box>
                </Box>
            )}
        </Box>
    );
}
