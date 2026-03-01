'use client';

import { Box, Typography, useMediaQuery } from '@mui/material';
import { useState, useEffect } from 'react';
import GameSidebar from '../_components/Gameboard/GameSidebar';
import LoreCounter from '../_components/Gameboard/LoreCounter';
import InkwellZone from '../_components/Gameboard/InkwellZone';
import DiscardPile from '../_components/Gameboard/DiscardPile';
import DeckPile from '../_components/Gameboard/DeckPile';
import ItemsZone from '../_components/Gameboard/ItemsZone';
import PlayZone from '../_components/Gameboard/PlayZone';
import useHandleCards from '../_components/Gameboard/_subcomponents/useHandleCards';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import PreferencesComponent from '../_components/_sharedcomponents/Preferences/PreferencesComponent';
import MessageBoxCenter from '../_components/Gameboard/_subcomponents/MessageBoxCenter';
import { useGame } from '../_contexts/Game.context';
import HandZoneFanScroll from '../_components/Gameboard/HandZoneFanScroll';

export default function GameBoard() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [compactSidebarExpanded, setCompactSidebarExpanded] = useState(false);
    const [isChatFocused, setIsChatFocused] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);
    const [userClosedWinScreen, setUserClosedWinScreen] = useState(false);
    const isCompact = useMediaQuery('(max-width: 1040px)');
    const isMobile = useMediaQuery('(max-width: 640px)');

    const { gameState, connectedPlayer, getOpponent, isSpectator } = useGame();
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

    const winners = gameState?.winners?.length ? gameState.winners : undefined;
    const preferenceTabs = winners ? ['endGame', 'soundOptions'] : ['currentGame', 'soundOptions'];

    useEffect(() => {
        if (winners && !userClosedWinScreen) {
            setPreferenceOpen(true);
        } else if (!winners && userClosedWinScreen) {
            setUserClosedWinScreen(false);
        }
    }, [winners, userClosedWinScreen]);

    const handlePreferenceToggle = () => {
        if (winners) setUserClosedWinScreen(true);
        setPreferenceOpen((open) => !open);
    };

    const getWinnerDisplayName = (winnerName: string): string => {
        if (isSpectator && gameState?.players) {
            const p1 = gameState.players[connectedPlayer]?.user?.username;
            const p2 = gameState.players[opponentPlayer]?.user?.username;
            if (winnerName === p1) return 'Player 1';
            if (winnerName === p2) return 'Player 2';
        }
        return winnerName;
    };

    // Guard against null gameState
    if (!gameState || !connectedPlayer || !(connectedPlayer in gameState.players)) {
        return (
            <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100vh',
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
            // Touch-friendly: no text selection, no context menu (e.g. dev tools on long-press)
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
            WebkitTapHighlightColor: 'transparent',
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
            gridTemplateColumns: 'minmax(0, 1fr)',
            gridTemplateRows: isMobile ? '1fr 1fr 2fr 2fr 1fr 1fr' : '1fr 1fr 2fr 2fr 1fr 1fr',
            height: '100%',
            width: '100%',
            minWidth: 0,
            gap: '0.375rem',
            padding: ' 0 0.75rem',
            position: 'relative',
        },
        // Row 1: Opponent hand area
        opponentHandRow: {
            display: 'flex',
            gap: '0.375rem',
            minHeight: 0,
            minWidth: 0,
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
            minWidth: 0,
            overflow: 'visible',
        },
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
        <Box
            sx={styles.container}
            onContextMenu={(e) => e.preventDefault()}
        >
            {/* Mobile: barra opponent in alto (lore + nome + 3 pulsanti + apri sidebar) */}
            {isMobile && (
                <GameSidebar
                    open={compactSidebarExpanded}
                    isMobile
                    mobileBarPosition="top"
                    onToggle={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                    playerLore={playerLore}
                    opponentLore={opponentLore}
                    preferenceToggle={handlePreferenceToggle}
                />
            )}

            {/* Main Game Area */}
            <Box sx={styles.mainContent}>
                <Box sx={styles.gameGrid}>
                    {/* Row 1: Opponent Hand Area */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        {(isCompact && !isMobile) && (
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                cardback={opponentCardback}
                                isCompact
                                trayPlayer={opponentPlayer}
                                isOpponent
                            />
                        )}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll isOpponent cardback={opponentCardback} cards={opponentHand} />
                        </Box>
                        <DeckPile cardback={opponentCardback} cardCount={53} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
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
                    <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                    {(isCompact && !isMobile) && (
                        <InkwellZone
                            available={playerAvailableInk}
                            total={playerInkwell.length}
                            cards={playerInkwell}
                            selectableInk={playerSelectableInk}
                            cardback={playerCardback}
                            isCompact
                            trayPlayer={connectedPlayer}
                        />
                    )}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll cardback={playerCardback} cards={playerHand} />
                        </Box>
                        <DeckPile cardback={playerCardback} cardCount={53} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                    </Box>
                </Box>
                <MessageBoxCenter isChatFocused={isChatFocused} />
            </Box>

            {/* Mobile: barra player in basso (lore + nome) */}
            {isMobile && (
                <GameSidebar
                    open={compactSidebarExpanded}
                    isMobile
                    mobileBarPosition="bottom"
                    onToggle={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                    playerLore={playerLore}
                    opponentLore={opponentLore}
                    preferenceToggle={handlePreferenceToggle}
                />
            )}

            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={handlePreferenceToggle}
                tabs={preferenceTabs}
                title={winners ? 'Game ended' : 'PREFERENCES'}
                subtitle={winners ? (winners.length > 1 ? 'Game ended in a draw' : `Winner is ${getWinnerDisplayName(winners[0])}`) : undefined}
            />

            {/* Sidebar on the right (desktop: sidebar; tablet: barra compatta + overlay) */}
            {!isMobile && (
                <GameSidebar
                    open={sidebarOpen}
                    preferenceToggle={handlePreferenceToggle}
                    isCompact={isCompact}
                    compactExpanded={compactSidebarExpanded}
                    onCompactToggle={() => setCompactSidebarExpanded(!compactSidebarExpanded)}
                    playerLore={playerLore}
                    opponentLore={opponentLore}
                />
            )}
        </Box>
    );
}
