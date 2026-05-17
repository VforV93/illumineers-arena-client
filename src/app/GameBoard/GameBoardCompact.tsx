'use client';

import { useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import GameSidebar from '../_components/Gameboard/GameSidebar';
import InkwellZone from '../_components/Gameboard/InkwellZone';
import DiscardPile from '../_components/Gameboard/DiscardPile';
import DeckPile from '../_components/Gameboard/DeckPile';
import ItemsZone from '../_components/Gameboard/ItemsZone';
import PlayZone from '../_components/Gameboard/PlayZone';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import PreferencesComponent from '../_components/_sharedcomponents/Preferences/PreferencesComponent';
import MessageBoxCenter from '../_components/Gameboard/_subcomponents/MessageBoxCenter';
import CardActionTrayNew from '../_components/Gameboard/_subcomponents/PlayerTray/CardActionTrayNew';
import HandZoneFanScroll from '../_components/Gameboard/HandZoneFanScroll';
import ActionAnimation from '../_components/Gameboard/_subcomponents/Animation/ActionAnimation';
import type { GameBoardLayoutProps } from './GameBoard.types';
import BoardBackground from '../_components/Gameboard/BoardBackground';

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'row' as const,
        height: '100dvh',
        width: '100%',
        overflow: 'hidden',
        userSelect: 'none' as const,
        WebkitUserSelect: 'none' as const,
        WebkitTouchCallout: 'none' as const,
        WebkitTapHighlightColor: 'transparent',
    },
    mainContent: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        overflow: 'hidden',
        position: 'relative' as const,
    },
    opponentTurnAura: {
        height: '10rem',
        width: '100%',
        position: 'absolute' as const,
        top: '-10rem',
        left: 0,
        right: 0,
        marginInline: 'auto',
        pointerEvents: 'none' as const,
        transition: 'box-shadow .5s',
    },
    playerTurnAura: {
        height: '10rem',
        width: '100%',
        position: 'absolute' as const,
        bottom: '-10rem',
        left: 0,
        right: 0,
        marginInline: 'auto',
        pointerEvents: 'none' as const,
        transition: 'box-shadow .5s',
    },
    gameGrid: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        height: '100%',
        width: '100%',
        minWidth: 0,
        gap: '0.375rem',
        padding: ' 0 0.75rem',
        position: 'relative' as const,
        '@media (min-width: 2560px)': {
            gap: '0.5rem',
            padding: '0 1rem',
        },
        '@media (min-width: 3840px)': {
            gap: '0.75rem',
            padding: '0 1.5rem',
        },
    },
    opponentHandRow: {
        display: 'flex',
        gap: '0.375rem',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible' as const,
    },
    /** Same inkwell / items split as player row (no lore column on board). */
    opponentZonesRow: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1fr)',
        gap: '0.375rem',
        minHeight: 0,
        alignItems: 'stretch',
    },
    /** Inkwell + Items split remaining space; tray column is content-sized (intrinsic width). */
    playerZonesRow: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1fr) auto',
        gap: '0.375rem',
        minHeight: 0,
        alignItems: 'stretch',
    },
    playerHandRow: {
        display: 'flex',
        gap: '0.375rem',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible' as const,
    },
};

export default function GameBoardCompact(props: GameBoardLayoutProps) {
    const {
        connectedPlayer,
        opponentPlayer,
        displayPlayerCharacters,
        displayPlayerItems,
        displayPlayerLocations,
        displayOpponentCharacters,
        displayOpponentItems,
        displayOpponentLocations,
        playerLocationsGrouped,
        opponentLocationsGrouped,
        newShiftedParentIds,
        playerLore,
        opponentLore,
        playerCardback,
        opponentCardback,
        activeBackground,
        playerHand,
        opponentHand,
        playerInkwell,
        opponentInkwell,
        playerAvailableInk,
        opponentAvailableInk,
        playerSelectableInk,
        opponentSelectableInk,
        preferenceTabs,
        playerAuraBoxShadow,
        opponentAuraBoxShadow,
        sidebarOpen,
        compactSidebarExpanded,
        onCompactSidebarToggle,
        isPreferenceOpen,
        onPreferenceToggle,
        gameEndState,
        promptTitle,
        menuTitle,
        hideMenuTitle,
        playerDeckCount,
        opponentDeckCount,
    } = props;

    const [compactChatOverlayOpen, setCompactChatOverlayOpen] = useState(false);

    const isPortrait = useMediaQuery('(orientation: portrait)');
    const isXlUp = useMediaQuery('(min-height: 1020px)');
    const isLargePortrait = isPortrait && isXlUp;

    const promptShortcutsEnabled = !compactChatOverlayOpen;

    const hasOpponentItems = displayOpponentItems.length > 0;
    const hasPlayerItems = displayPlayerItems.length > 0;

    const gridTemplateRows = isLargePortrait
        ? [
            '1fr',                           // opponent hand
            '1fr',                           // opponent inkwell
            hasOpponentItems ? '1fr' : null, // opponent items (optional)
            '3fr',                           // opponent playzone
            !hideMenuTitle ? 'auto' : null,  // center message (optional)
            '3fr',                           // player playzone
            hasPlayerItems ? '1fr' : null,   // player items (optional)
            '1fr',                           // player inkwell+tray
            '1fr',                           // player hand
        ].filter(Boolean).join(' ')
        : isPortrait
            ? (!hideMenuTitle
                ? '1fr 1fr 3fr auto 3fr 1fr 1fr'
                : '1fr 1fr 3.5fr 3.5fr 1fr 1fr')
            : (!hideMenuTitle
                ? '1fr 1fr 1.8fr auto 2fr 1fr 1fr'
                : '1fr 1fr 2fr 2fr 1fr 1fr');

    return (
        <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
            <BoardBackground activeBackground={activeBackground} />
            <Box sx={styles.mainContent}>
                <Box sx={{ ...styles.opponentTurnAura, boxShadow: opponentAuraBoxShadow }} />
                <Box sx={{ ...styles.playerTurnAura, boxShadow: playerAuraBoxShadow }} />
                <Box sx={{ ...styles.gameGrid, gridTemplateRows }}>
                    {/* Row 1: Opponent Hand Area — same as GameBoardDesktop */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0, zIndex: 25, position: 'relative' }}>
                            <HandZoneFanScroll isOpponent playerId={opponentPlayer} cardback={opponentCardback} cards={opponentHand} compactSize={false} />
                        </Box>
                        <DeckPile trayPlayer={opponentPlayer} cardback={opponentCardback} cardCount={opponentDeckCount} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                    </Box>

                    {/* Row 2: Opponent Zones — no LoreCounter (lore in compact sidebar) */}
                    {isLargePortrait ? (
                        <>
                            <Box sx={{ minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' }}>
                                <InkwellZone
                                    available={opponentAvailableInk}
                                    total={opponentInkwell.length}
                                    cards={opponentInkwell}
                                    selectableInk={opponentSelectableInk}
                                    isOpponent
                                    cardback={opponentCardback}
                                    playerId={opponentPlayer}
                                />
                            </Box>
                            {hasOpponentItems && (
                                <Box sx={{ minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' }}>
                                    <ItemsZone items={displayOpponentItems} isOpponent />
                                </Box>
                            )}
                        </>
                    ) : (
                        <Box sx={styles.opponentZonesRow}>
                            <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                                <InkwellZone
                                    available={opponentAvailableInk}
                                    total={opponentInkwell.length}
                                    cards={opponentInkwell}
                                    selectableInk={opponentSelectableInk}
                                    isOpponent
                                    cardback={opponentCardback}
                                    playerId={opponentPlayer}
                                />
                            </Box>
                            <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                                <ItemsZone items={displayOpponentItems} isOpponent />
                            </Box>
                        </Box>
                    )}

                    {/* Row 3/4: Opponent Field */}
                    <PlayZone
                        isOpponent
                        characters={displayOpponentCharacters}
                        locations={displayOpponentLocations}
                        locationsGrouped={opponentLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {!hideMenuTitle && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                            <MessageBoxCenter isChatFocused={false} promptTitle={promptTitle} menuTitle={menuTitle} />
                        </Box>
                    )}

                    {/* Player Field */}
                    <PlayZone
                        characters={displayPlayerCharacters}
                        locations={displayPlayerLocations}
                        locationsGrouped={playerLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {/* Player Zones + Action Tray — no LoreCounter */}
                    {isLargePortrait ? (
                        <>
                            {hasPlayerItems && (
                                <Box sx={{ minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' }}>
                                    <ItemsZone items={displayPlayerItems} />
                                </Box>
                            )}
                            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '0.375rem', minHeight: 0, height: '100%', alignItems: 'stretch' }}>
                                <Box sx={{ minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' }}>
                                    <InkwellZone
                                        available={playerAvailableInk}
                                        total={playerInkwell.length}
                                        cards={playerInkwell}
                                        selectableInk={playerSelectableInk}
                                        cardback={playerCardback}
                                        playerId={connectedPlayer}
                                    />
                                </Box>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'stretch',
                                        justifyContent: 'flex-end',
                                        width: 'max-content',
                                        maxWidth: '100%',
                                        flexShrink: 0,
                                        justifySelf: 'end',
                                    }}
                                >
                                    <CardActionTrayNew isChatFocused={false} promptShortcutsEnabled={promptShortcutsEnabled} />
                                </Box>
                            </Box>
                        </>
                    ) : (
                        <Box sx={styles.playerZonesRow}>
                            <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                                <InkwellZone
                                    available={playerAvailableInk}
                                    total={playerInkwell.length}
                                    cards={playerInkwell}
                                    selectableInk={playerSelectableInk}
                                    cardback={playerCardback}
                                    playerId={connectedPlayer}
                                />
                            </Box>
                            <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                                <ItemsZone items={displayPlayerItems} />
                            </Box>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'stretch',
                                    justifyContent: 'flex-end',
                                    width: 'max-content',
                                    maxWidth: '100%',
                                    flexShrink: 0,
                                    justifySelf: 'end',
                                }}
                            >
                                <CardActionTrayNew isChatFocused={false} promptShortcutsEnabled={promptShortcutsEnabled} />
                            </Box>
                        </Box>
                    )}

                    {/* Row 6: Player Hand Area */}
                    <Box sx={styles.playerHandRow}>
                        <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0, zIndex: 25, position: 'relative' }}>
                            <HandZoneFanScroll playerId={connectedPlayer} cardback={playerCardback} cards={playerHand} />
                        </Box>
                        <DeckPile trayPlayer={connectedPlayer} cardback={playerCardback} cardCount={playerDeckCount} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                    </Box>
                    <ActionAnimation />
                </Box>
            </Box>

            <PopupShell sidebarOpen={sidebarOpen} />
            <GameSidebar
                open={sidebarOpen}
                preferenceToggle={onPreferenceToggle}
                isCompact
                playerLore={playerLore}
                opponentLore={opponentLore}
                onCompactChatOverlayOpenChange={setCompactChatOverlayOpen}
            />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={onPreferenceToggle}
                tabs={preferenceTabs}
                gameEndState={gameEndState}
            />
        </Box>
    );
}
