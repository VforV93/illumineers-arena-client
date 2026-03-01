'use client';

import { Box } from '@mui/material';
import GameSidebar from '../_components/Gameboard/GameSidebar';
import LoreCounter from '../_components/Gameboard/LoreCounter';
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
        flexDirection: 'row' as const,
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
        gridTemplateRows: '1fr 1fr 2fr 2fr 1fr 1fr',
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
    opponentZonesRow: {
        display: 'grid',
        gridTemplateColumns: 'auto 0.85fr 1fr',
        gap: '0.375rem',
        minHeight: 0,
    },
    playerZonesRow: {
        display: 'grid',
        gridTemplateColumns: 'auto 0.85fr 1fr',
        gap: '0.375rem',
        minHeight: 0,
    },
    playerHandRow: {
        display: 'flex',
        gap: '0.375rem',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible' as const,
    },
};

export default function GameBoardDesktop(props: GameBoardLayoutProps) {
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
            <Box sx={styles.mainContent}>
                <Box sx={styles.gameGrid}>
                    {/* Row 1: Opponent Hand Area */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} isOpponent sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll isOpponent cardback={opponentCardback} cards={opponentHand} compactSize={false} />
                        </Box>
                        <DeckPile cardback={opponentCardback} cardCount={53} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                    </Box>

                    {/* Row 2: Opponent Zones */}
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
                        <ItemsZone items={displayOpponentItems} newShiftedParentIds={newShiftedParentIds} />
                    </Box>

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
                    <Box sx={styles.playerZonesRow}>
                        <LoreCounter count={playerLore} />
                        <InkwellZone
                            available={playerAvailableInk}
                            total={playerInkwell.length}
                            cards={playerInkwell}
                            selectableInk={playerSelectableInk}
                            cardback={playerCardback}
                        />
                        <ItemsZone items={displayPlayerItems} newShiftedParentIds={newShiftedParentIds} />
                    </Box>

                    {/* Row 6: Player Hand Area */}
                    <Box sx={styles.playerHandRow}>
                        <DiscardPile trayPlayer={connectedPlayer} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <HandZoneFanScroll cardback={playerCardback} cards={playerHand} />
                        </Box>
                        <DeckPile cardback={playerCardback} cardCount={53} sx={{ marginBottom: '0.375rem', flexShrink: 0 }} />
                    </Box>
                </Box>
                <MessageBoxCenter isChatFocused={false} />
            </Box>

            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={onPreferenceToggle}
                tabs={preferenceTabs}
                title={winners ? 'Game ended' : 'PREFERENCES'}
                subtitle={winners ? (winners.length > 1 ? 'Game ended in a draw' : `Winner is ${getWinnerDisplayName(winners[0])}`) : undefined}
            />

            <GameSidebar
                open={sidebarOpen}
                preferenceToggle={onPreferenceToggle}
                isCompact={false}
                compactExpanded={compactSidebarExpanded}
                onCompactToggle={onCompactSidebarToggle}
                playerLore={playerLore}
                opponentLore={opponentLore}
            />
        </Box>
    );
}
