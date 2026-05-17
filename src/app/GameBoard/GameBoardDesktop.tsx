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
import CardActionTrayNew from '../_components/Gameboard/_subcomponents/PlayerTray/CardActionTrayNew';
import HandZoneFanScroll from '../_components/Gameboard/HandZoneFanScroll';
import ActionAnimation from '../_components/Gameboard/_subcomponents/Animation/ActionAnimation';
import { useBreakpointName } from '../_components/Gameboard/_subcomponents/useBreakpointName';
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
        // rows are set dynamically in the component based on prompt state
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
    opponentZonesRow: {
        display: 'grid',
        /* minmax: Firefox often undersizes a plain auto column; LoreCounter width tracks row height. */
        gridTemplateColumns: 'minmax(3.5rem, max-content) 0.85fr 1fr',
        gap: '0.375rem',
        minHeight: 0,
    },
    playerZonesRow: {
        display: 'grid',
        /* Same first column as opponent row for a consistent lore column. */
        gridTemplateColumns: 'minmax(3.5rem, max-content) 0.85fr 1fr auto',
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

    const breakpoint = useBreakpointName();
    const playRowFr =
        breakpoint === 'xxxl' ? '3.5fr' :
        breakpoint === 'xxl'  ? '3fr' :
        breakpoint === 'xl'   ? '2.5fr' :
        '2fr';

    const gridTemplateRows = !hideMenuTitle
        ? `1fr 1fr ${playRowFr} auto ${playRowFr}  1fr 1fr`
        : `1fr 1fr ${playRowFr}  ${playRowFr}  1fr 1fr`;

    return (
        <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
                <BoardBackground activeBackground={activeBackground} />
                <Box sx={styles.mainContent}>
                <Box sx={{ ...styles.opponentTurnAura, boxShadow: opponentAuraBoxShadow }} />
                <Box sx={{ ...styles.playerTurnAura, boxShadow: playerAuraBoxShadow }} />
                <Box sx={{ ...styles.gameGrid, gridTemplateRows }}>
                    {/* Row 1: Opponent Hand Area */}
                    <Box sx={styles.opponentHandRow}>
                        <DiscardPile trayPlayer={opponentPlayer} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0, zIndex: 25, position: 'relative' }}>
                            <HandZoneFanScroll isOpponent playerId={opponentPlayer} cardback={opponentCardback} cards={opponentHand} compactSize={false} />
                        </Box>
                        <DeckPile trayPlayer={opponentPlayer} cardback={opponentCardback} cardCount={opponentDeckCount} sx={{ marginTop: '0.375rem', flexShrink: 0 }} />
                    </Box>

                    {/* Row 2: Opponent Zones */}
                    <Box sx={styles.opponentZonesRow}>
                        <LoreCounter count={opponentLore} isOpponent />
                        <InkwellZone
                            available={opponentAvailableInk}
                            total={opponentInkwell.length}
                            cards={opponentInkwell}
                            selectableInk={opponentSelectableInk}
                            isOpponent
                            cardback={opponentCardback}
                            playerId={opponentPlayer}
                        />
                        <ItemsZone items={displayOpponentItems} isOpponent />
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

                    {/* Row 5: Player Zones + Action Tray */}
                    <Box sx={styles.playerZonesRow}>
                        <LoreCounter count={playerLore} />
                        <InkwellZone
                            available={playerAvailableInk}
                            total={playerInkwell.length}
                            cards={playerInkwell}
                            selectableInk={playerSelectableInk}
                            cardback={playerCardback}
                            playerId={connectedPlayer}
                        />
                        <ItemsZone items={displayPlayerItems} />
                        <Box sx={{ display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end' }}>
                            <CardActionTrayNew isChatFocused={false} />
                        </Box>
                    </Box>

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
                isCompact={false}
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
