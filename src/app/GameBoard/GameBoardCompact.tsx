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
        // rows are set dynamically in the component based on prompt state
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
    opponentZonesRowCompact: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: '1fr',
        gap: '0.375rem',
        minHeight: 0,
        height: '100%',
    },
    playerZonesRowCompact: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: '1fr',
        gap: '0.375rem',
        minHeight: 0,
        height: '100%',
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
                    {/* Row 1: Opponent Hand Area - Compact: Discard + Inkwell (compact) + Hand + Deck */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        <InkwellZone
                            available={opponentAvailableInk}
                            total={opponentInkwell.length}
                            cards={opponentInkwell}
                            cardback={opponentCardback}
                            isCompact
                            trayPlayer={opponentPlayer}
                            isOpponent
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll isOpponent cardback={opponentCardback} cards={opponentHand} compactSize={false} />
                        </Box>
                        <DeckPile cardback={opponentCardback} cardCount={opponentDeckCount} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                    </Box>

                    {/* Row 2: Opponent Zones - Compact: only ItemsZone */}
                    <Box sx={styles.opponentZonesRowCompact}>
                        <ItemsZone
                            items={displayOpponentItems}
                            newShiftedParentIds={newShiftedParentIds}
                            isOpponent
                            sx={{ width: '100%', height: '100%', minHeight: 0, minWidth: 0 }}
                        />
                    </Box>

                    {/* Row 3: Opponent Field */}
                    <PlayZone
                        isOpponent
                        characters={displayOpponentCharacters}
                        locations={displayOpponentLocations}
                        locationsGrouped={opponentLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {/* Row 4 (conditional): Center Message */}
                    {!hideMenuTitle && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                            <MessageBoxCenter isChatFocused={false} promptTitle={promptTitle} menuTitle={menuTitle} />
                        </Box>
                    )}

                    {/* Row 4/5: Player Field */}
                    <PlayZone
                        characters={displayPlayerCharacters}
                        locations={displayPlayerLocations}
                        locationsGrouped={playerLocationsGrouped}
                        newShiftedParentIds={newShiftedParentIds}
                    />

                    {/* Row 5: Player Zones - Compact: ItemsZone + Action Tray */}
                    <Box sx={styles.playerZonesRowCompact}>
                        <Box
                            sx={{
                                display: 'flex',
                                gap: '0.375rem',
                                alignItems: 'stretch',
                                minHeight: 0,
                                height: '100%',
                                minWidth: 0,
                            }}
                        >
                            <Box
                                sx={{
                                    flex: 1,
                                    minWidth: 0,
                                    minHeight: 0,
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <ItemsZone
                                    items={displayPlayerItems}
                                    newShiftedParentIds={newShiftedParentIds}
                                    sx={{ width: '100%', height: '100%', minHeight: 0 }}
                                />
                            </Box>
                            <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'stretch' }}>
                                <CardActionTrayNew isChatFocused={false} />
                            </Box>
                        </Box>
                    </Box>

                    {/* Row 6: Player Hand Area - Compact: Discard + Inkwell (compact) + Hand + Deck */}
                    <Box sx={styles.playerHandRow}>
                        <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                        <InkwellZone
                            available={playerAvailableInk}
                            total={playerInkwell.length}
                            cards={playerInkwell}
                            selectableInk={playerSelectableInk}
                            cardback={playerCardback}
                            isCompact
                            trayPlayer={connectedPlayer}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll cardback={playerCardback} cards={playerHand} />
                        </Box>
                        <DeckPile cardback={playerCardback} cardCount={playerDeckCount} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                    </Box>
                    <ActionAnimation />
                </Box>
            </Box>

            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={onPreferenceToggle}
                tabs={preferenceTabs}
                gameEndState={gameEndState}
            />

            <GameSidebar
                open={sidebarOpen}
                preferenceToggle={onPreferenceToggle}
                isCompact
                playerLore={playerLore}
                opponentLore={opponentLore}
            />
        </Box>
    );
}
