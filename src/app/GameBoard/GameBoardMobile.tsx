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
import HandZoneFanScroll from '../_components/Gameboard/HandZoneFanScroll';
import type { GameBoardLayoutProps } from './GameBoard.types';

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column' as const,
        height: '100vh',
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
    gameGrid: {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: '0.5fr 1fr 2fr 2fr 1fr 1fr',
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
        maxHeight: '80px',
    },
    playerHandRow: {
        display: 'flex',
        gap: '0.375rem',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible' as const,
    },
};

export default function GameBoardMobile(props: GameBoardLayoutProps) {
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
        winners,
        preferenceTabs,
        sidebarOpen,
        compactSidebarExpanded,
        onCompactSidebarToggle,
        isPreferenceOpen,
        onPreferenceToggle,
        getWinnerDisplayName,
    } = props;

    return (
        <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
            {/* Mobile: barra opponent in alto */}
            <GameSidebar
                open={compactSidebarExpanded}
                isMobile
                mobileBarPosition="top"
                onToggle={onCompactSidebarToggle}
                playerLore={playerLore}
                opponentLore={opponentLore}
                preferenceToggle={onPreferenceToggle}
            />

            <Box sx={styles.mainContent}>
                <Box sx={styles.gameGrid}>
                    {/* Row 1: Opponent Hand - solo HandZone */}
                    <Box sx={styles.opponentHandRow}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll isOpponent cardback={opponentCardback} cards={opponentHand} compactSize />
                        </Box>
                    </Box>

                    {/* Row 2: Discard + Inkwell + Deck opponent */}
                    <Box sx={{ display: 'flex', gap: '0.375rem', alignItems: 'center', minHeight: 0 }}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent compactSize sx={{ flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                selectableInk={opponentSelectableInk}
                                isOpponent
                                cardback={opponentCardback}
                                trayPlayer={opponentPlayer}
                            />
                        </Box>
                        <DeckPile cardback={opponentCardback} cardCount={53} compactSize sx={{ flexShrink: 0 }} />
                    </Box>

                    {/* Row 3: Opponent Field - PlayZone full height; if items, ItemsZone above and PlayZone shrinks */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', minHeight: 0, height: '100%' }}>
                        {displayOpponentItems.length > 0 && (
                            <Box sx={{ flexShrink: 0, minWidth: 0, overflow: 'hidden' }}>
                                <ItemsZone items={displayOpponentItems} newShiftedParentIds={newShiftedParentIds} />
                            </Box>
                        )}
                        <Box sx={{ flex: 1, minHeight: 0, minWidth: 0 }}>
                            <PlayZone
                                isOpponent
                                characters={displayOpponentCharacters}
                                locations={displayOpponentLocations}
                                locationsGrouped={opponentLocationsGrouped}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    </Box>

                    {/* Row 4: Player Field - PlayZone full height; if items, ItemsZone above and PlayZone shrinks */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', minHeight: 0, height: '100%' }}>
                        {displayPlayerItems.length > 0 && (
                            <Box sx={{ flexShrink: 0, minWidth: 0, overflow: 'hidden' }}>
                                <ItemsZone items={displayPlayerItems} newShiftedParentIds={newShiftedParentIds} />
                            </Box>
                        )}
                        <Box sx={{ flex: 1, minHeight: 0, minWidth: 0 }}>
                            <PlayZone
                                characters={displayPlayerCharacters}
                                locations={displayPlayerLocations}
                                locationsGrouped={playerLocationsGrouped}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    </Box>

                    {/* Row 5: Discard + Inkwell + Deck player */}
                    <Box sx={{ display: 'flex', gap: '0.375rem', alignItems: 'center', minHeight: 0 }}>
                        <DiscardPile trayPlayer={connectedPlayer} compactSize sx={{ flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <InkwellZone
                                available={playerAvailableInk}
                                total={playerInkwell.length}
                                cards={playerInkwell}
                                selectableInk={playerSelectableInk}
                                cardback={playerCardback}
                                trayPlayer={connectedPlayer}
                            />
                        </Box>
                        <DeckPile cardback={playerCardback} cardCount={53} compactSize sx={{ flexShrink: 0 }} />
                    </Box>

                    {/* Row 6: Player Hand - solo HandZone */}
                    <Box sx={styles.playerHandRow}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll cardback={playerCardback} cards={playerHand} />
                        </Box>
                    </Box>
                </Box>
                <MessageBoxCenter isChatFocused={false} />
            </Box>

            {/* Mobile: barra player in basso */}
            <GameSidebar
                open={compactSidebarExpanded}
                isMobile
                mobileBarPosition="bottom"
                onToggle={onCompactSidebarToggle}
                playerLore={playerLore}
                opponentLore={opponentLore}
                preferenceToggle={onPreferenceToggle}
            />

            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={onPreferenceToggle}
                tabs={preferenceTabs}
                title={winners ? 'Game ended' : 'PREFERENCES'}
                subtitle={winners ? (winners.length > 1 ? 'Game ended in a draw' : `Winner is ${getWinnerDisplayName(winners[0])}`) : undefined}
            />
        </Box>
    );
}
