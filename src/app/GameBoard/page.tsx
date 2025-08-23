'use client';

import { Box, useTheme } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { OpponentCardTray } from '../_components/Gameboard/OpponentCardTray/OpponentCardTray-new-layout';
import { Board } from '@/app/_components/Gameboard/Board/Board-new-layout';
import { PlayerCardTray } from '@/app/_components/Gameboard/PlayerCardTray/PlayerCardTray-new-layout';
import { LoreCounter } from '@/app/_components/Gameboard/_subcomponents/LoreCounter/LoreCounter-new-layout';
import { useGame } from '../_contexts/Game.context';
import ChatDrawer from '../_components/Gameboard/_subcomponents/Overlays/ChatDrawer/ChatDrawer';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import PreferencesComponent from '../_components/_sharedcomponents/Preferences/PreferencesComponent';
import PlayerHand from '../_components/Gameboard/_subcomponents/PlayerTray/PlayerHand';

export default function GameBoardNewLayout() {
    const theme = useTheme();
    const router = useRouter();
    const { gameState, connectedPlayer, getOpponent, lobbyState, isSpectator } = useGame();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);

    const toggleSidebar = () => {
        localStorage.setItem('sidebarState', !sidebarOpen ? 'true' : 'false');
        setSidebarOpen(!sidebarOpen);
    }

    useEffect(() => {
        if (!connectedPlayer && !isSpectator) {
            router.push('/lobby');
        }
    }, [connectedPlayer, isSpectator, router]);

    useEffect(() => {
        if (gameState?.winner) {
            setPreferenceOpen(true);
        } else {
            setPreferenceOpen(false);
        }
    }, [gameState?.winner]);

    const handlePreferenceToggle = () => {
        setPreferenceOpen(!isPreferenceOpen);
    }

    // check if game ended already.
    const winners = gameState?.winner ? gameState.winner : undefined;
    const preferenceTabs = winners ? ['endGame'] : ['currentGame']

    if (!gameState || !connectedPlayer) {
        return <div>Loading...</div>;
    }

    const opponentPlayer = getOpponent(connectedPlayer);

    const styles = {
        container: {
            display: 'flex',
            height: '100vh',
            width: '100%',
        },
        mainContent: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: theme.palette.mode === 'dark' ? '0 1px 3px 0 rgba(255, 255, 255, 0.1)' : '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        },
        topSection: {
            height: '10%',
            width: '100%',
            marginBottom: '4px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            transition: 'duration 500ms ease-in-out',
        },
        centerSection: {
            height: '80%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
        },
        bottomSection: {
            height: '10%',
            width: '100%',
            marginTop: '4px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            transition: 'duration 500ms ease-in-out',
        },

    };

    return (
        <Box sx={styles.container}>
            {/* Main Content Area */}
            <Box sx={styles.mainContent}>
                {/* Game Table */}

                <main id="lorcanito-game-table-root" style={{
                    position: 'relative',
                    display: 'flex',
                    height: '100%',
                    overflow: 'visible',
                    flexDirection: 'column',
                }}>
                    {/* Top Section - Opponent Area */}
                    <Box sx={styles.topSection}>
                        <OpponentCardTray
                            trayPlayer={opponentPlayer}
                            sidebarOpen={sidebarOpen}
                        />
                    </Box>

                    {/* Center Section - Game Board */}
                    <Box sx={styles.centerSection}>
                        <Board
                            sidebarOpen={sidebarOpen}
                            opponentPlayer={opponentPlayer}
                            connectedPlayer={connectedPlayer}
                        />
                    </Box>

                    {/* Bottom Section - Player Area */}
                    <Box sx={styles.bottomSection}>
                        <PlayerCardTray
                            trayPlayer={connectedPlayer}
                            sidebarOpen={sidebarOpen}
                        />
                    </Box>

                    {/* Player Hand - Directly in page */}
                    <Box sx={{
                        position: 'absolute',
                        bottom: '-5%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 'auto',
                        maxWidth: '70%',
                        height: '25%',
                        zIndex: 10,
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '0 8px',
                        overflowY: 'hidden',
                        overflowX: 'scroll',
                        transition: 'bottom 0.2s ease-in-out',
                        '&:hover': {
                            bottom: '0',
                            transition: 'bottom 0.2s ease-in-out',
                        },

                    }}>
                        <PlayerHand
                            clickDisabled={false}
                            cards={gameState.players[connectedPlayer]?.cardPiles?.hand || []}
                            allowHover={true}
                            isOpponent={false}
                        />
                    </Box>
                </main>
            </Box>

            {/* Overlay Components */}
            <ChatDrawer
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
            />
            <PopupShell sidebarOpen={sidebarOpen} />
            <PreferencesComponent
                sidebarOpen={sidebarOpen}
                isPreferenceOpen={isPreferenceOpen}
                preferenceToggle={handlePreferenceToggle}
                tabs={preferenceTabs}
                title={winners ? 'Game ended' : 'PREFERENCES'}
                subtitle={winners ? winners.length > 1 ? 'Game ended in a draw' : `Winner is ${winners[0]}` : undefined}
            />
        </Box>
    );
}
