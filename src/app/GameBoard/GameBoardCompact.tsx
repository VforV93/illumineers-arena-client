'use client';

import { Box } from '@mui/material';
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

    const gridTemplateRows = !hideMenuTitle
        ? '1fr 1fr 1.8fr auto 2fr 1fr 1fr'
        : '1fr 1fr 2fr 2fr 1fr 1fr';

    return (
        <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
            <Box sx={styles.mainContent}>
                <Box sx={{ ...styles.opponentTurnAura, boxShadow: opponentAuraBoxShadow }} />
                <Box sx={{ ...styles.playerTurnAura, boxShadow: playerAuraBoxShadow }} />
                <Box sx={{ ...styles.gameGrid, gridTemplateRows }}>
                    {/* Row 1: Opponent Hand Area — same as GameBoardDesktop */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll isOpponent cardback={opponentCardback} cards={opponentHand} compactSize={false} />
                        </Box>
                        <DeckPile cardback={opponentCardback} cardCount={opponentDeckCount} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                    </Box>

                    {/* Row 2: Opponent Zones — no LoreCounter (lore in compact sidebar) */}
                    <Box sx={styles.opponentZonesRow}>
                        <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                selectableInk={opponentSelectableInk}
                                isOpponent
                                cardback={opponentCardback}
                            />
                        </Box>
                        <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                            <ItemsZone items={displayOpponentItems} isOpponent />
                        </Box>
                    </Box>

                    {/* Row 3: Opponent Field */}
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
                    <Box sx={styles.playerZonesRow}>
                        <Box sx={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
                            <InkwellZone
                                available={playerAvailableInk}
                                total={playerInkwell.length}
                                cards={playerInkwell}
                                selectableInk={playerSelectableInk}
                                cardback={playerCardback}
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
                            <CardActionTrayNew isChatFocused={false} />
                        </Box>
                    </Box>

                    {/* Row 6: Player Hand Area */}
                    <Box sx={styles.playerHandRow}>
                        <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll cardback={playerCardback} cards={playerHand} />
                        </Box>
                        <DeckPile cardback={playerCardback} cardCount={playerDeckCount} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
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
