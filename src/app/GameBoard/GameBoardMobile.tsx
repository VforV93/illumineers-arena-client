'use client';

import { Box } from '@mui/material';
import { useGame } from '../_contexts/Game.context';
import { usePassConfirmation } from '../_components/Gameboard/_gameSidebar/GameSidebarShared';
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
import ActionAnimation from '../_components/Gameboard/_subcomponents/Animation/ActionAnimation';
import type { GameBoardLayoutProps } from './GameBoard.types';
import BoardBackground from '../_components/Gameboard/BoardBackground';

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column' as const,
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
        gap: '0.25rem',
        padding: '0 0.25rem',
        position: 'relative' as const,
    },
    opponentHandRow: {
        display: 'flex',
        gap: '0.375rem',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible' as const,
        maxHeight: '64px',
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

    const { sendGameMessage } = useGame();
    const { passConfirmDialog } = usePassConfirmation(sendGameMessage);

    const gridTemplateRows = !hideMenuTitle
        ? '0.38fr 1fr 2.9fr auto 2.9fr 1fr 1.2fr'
        : '0.42fr 1fr 3fr 3fr 1fr 1.2fr';

    return (
        <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
            <BoardBackground activeBackground={activeBackground} />
            {/* Mobile: barra opponent in alto */}
            <GameSidebar
                open={compactSidebarExpanded}
                isMobile
                mobileBarPosition="top"
                onToggle={onCompactSidebarToggle}
                playerLore={playerLore}
                opponentLore={opponentLore}
                preferenceToggle={onPreferenceToggle}
                hideMobilePlayerNames
            />

                <Box sx={styles.mainContent}>
                <Box sx={{ ...styles.opponentTurnAura, boxShadow: opponentAuraBoxShadow }} />
                <Box sx={{ ...styles.playerTurnAura, boxShadow: playerAuraBoxShadow }} />
                <Box sx={{ ...styles.gameGrid, gridTemplateRows }}>
                    {/* Row 1: Opponent Hand - solo HandZone */}
                    <Box sx={styles.opponentHandRow}>
                        <Box sx={{ flex: 1, minWidth: 0, zIndex: 25, position: 'relative' }}>
                            <HandZoneFanScroll isOpponent playerId={opponentPlayer} cardback={opponentCardback} cards={opponentHand} compactSize />
                        </Box>
                    </Box>

                    {/* Row 2: Discard + Inkwell + Deck opponent */}
                    <Box
                        sx={{
                            display: 'flex',
                            gap: '0.375rem',
                            alignItems: 'center',
                            minHeight: '100%',
                            marginTop: '-0.125rem',
                        }}
                    >
                        <DiscardPile trayPlayer={opponentPlayer} compactSize sx={{ flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
                            <InkwellZone
                                available={opponentAvailableInk}
                                total={opponentInkwell.length}
                                cards={opponentInkwell}
                                selectableInk={opponentSelectableInk}
                                isOpponent
                                cardback={opponentCardback}
                                trayPlayer={opponentPlayer}
                                playerId={opponentPlayer}
                            />
                        </Box>
                        <DeckPile trayPlayer={opponentPlayer} cardback={opponentCardback} cardCount={opponentDeckCount} compactSize sx={{ flexShrink: 0 }} />
                    </Box>

                    {/* Row 3: Opponent Field — grid gives items strip a definite height share (flex-only was content-sized, breaking height:100% on ItemsZone) */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateRows:
                                displayOpponentItems.length > 0
                                    ? 'minmax(3.75rem, 0.4fr) minmax(0, 1fr)'
                                    : 'minmax(0, 1fr)',
                            gap: '0.375rem',
                            minHeight: 0,
                            height: '100%',
                        }}
                    >
                        {displayOpponentItems.length > 0 && (
                            <Box
                                sx={{
                                    minWidth: 0,
                                    minHeight: 0,
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    overflow: 'hidden',
                                }}
                            >
                                <ItemsZone
                                    items={displayOpponentItems}
                                    isOpponent
                                    sx={{ width: '100%', height: '100%', minHeight: 0 }}
                                />
                            </Box>
                        )}
                        <Box sx={{ minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
                            <PlayZone
                                isOpponent
                                characters={displayOpponentCharacters}
                                locations={displayOpponentLocations}
                                locationsGrouped={opponentLocationsGrouped}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                    </Box>

                    {/* Row 4 (conditional): Center Message */}
                    {!hideMenuTitle && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                            <MessageBoxCenter isChatFocused={false} promptTitle={promptTitle} menuTitle={menuTitle} />
                        </Box>
                    )}

                    {/* Row 4/5: Player Field — play row first, items strip gets a fixed grid share at bottom */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateRows:
                                displayPlayerItems.length > 0
                                    ? 'minmax(0, 1fr) minmax(3.75rem, 0.26fr)'
                                    : 'minmax(0, 1fr)',
                            gap: '0.375rem',
                            minHeight: 0,
                            height: '100%',
                        }}
                    >
                        <Box sx={{ minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
                            <PlayZone
                                characters={displayPlayerCharacters}
                                locations={displayPlayerLocations}
                                locationsGrouped={playerLocationsGrouped}
                                newShiftedParentIds={newShiftedParentIds}
                            />
                        </Box>
                        {displayPlayerItems.length > 0 && (
                            <Box
                                sx={{
                                    minWidth: 0,
                                    minHeight: 0,
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    overflow: 'hidden',
                                }}
                            >
                                <ItemsZone
                                    items={displayPlayerItems}
                                    sx={{ width: '100%', height: '100%', minHeight: 0 }}
                                />
                            </Box>
                        )}
                    </Box>

                    {/* Row 5: Discard + Inkwell + Deck player */}
                    <Box sx={{ display: 'flex', gap: '0.375rem', alignItems: 'center', minHeight: 0 }}>
                        <DiscardPile trayPlayer={connectedPlayer} compactSize sx={{ flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
                            <InkwellZone
                                available={playerAvailableInk}
                                total={playerInkwell.length}
                                cards={playerInkwell}
                                selectableInk={playerSelectableInk}
                                cardback={playerCardback}
                                trayPlayer={connectedPlayer}
                                playerId={connectedPlayer}
                            />
                        </Box>
                        <DeckPile trayPlayer={connectedPlayer} cardback={playerCardback} cardCount={playerDeckCount} compactSize sx={{ flexShrink: 0 }} />
                    </Box>

                    {/* Row 6: Player Hand - solo HandZone */}
                    <Box sx={styles.playerHandRow}>
                        <Box sx={{ flex: 1, minWidth: 0, zIndex: 25, position: 'relative' }}>
                            <HandZoneFanScroll playerId={connectedPlayer} cardback={playerCardback} cards={playerHand} />
                        </Box>
                    </Box>
                    <ActionAnimation />
                </Box>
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
                hideMobilePlayerNames
            />

            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={onPreferenceToggle}
                tabs={preferenceTabs}
                gameEndState={gameEndState}
            />
            {passConfirmDialog}
        </Box>
    );
}
