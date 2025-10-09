'use client';

import { Box } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { OpponentCardTray } from '../_components/Gameboard/OpponentCardTray/OpponentCardTray';
import { Board } from '@/app/_components/Gameboard/Board/Board';
import { PlayerCardTray } from '@/app/_components/Gameboard/PlayerCardTray/PlayerCardTray';
import { useGame } from '../_contexts/Game.context';
import ChatDrawer from '../_components/Gameboard/_subcomponents/Overlays/ChatDrawer/ChatDrawer';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import PreferencesComponent from '../_components/_sharedcomponents/Preferences/PreferencesComponent';
import PlayerHand from '../_components/Gameboard/_subcomponents/PlayerTray/PlayerHand';
import { MatchType } from '../_constants/constants';
import Confetti from 'react-confetti';


export default function GameBoardNewLayout() {
    // const theme = useTheme();
    const router = useRouter();
    const { gameState, connectedPlayer, getOpponent, lobbyState } = useGame();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);

    const toggleSidebar = () => {
        localStorage.setItem('sidebarState', !sidebarOpen ? 'true' : 'false');
        setSidebarOpen(!sidebarOpen);
    }

    useEffect(() => {
        if (lobbyState && !lobbyState.gameOngoing && lobbyState.gameType !== MatchType.Quick) {
            router.push('/lobby');
        }
    }, [lobbyState, router]);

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
        },
        topSection: {
            height: '10%',
            width: '100%',
            marginBottom: '4px',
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
            transition: 'duration 500ms ease-in-out',
        },

    };

    return (
        <Box sx={styles.container}>
            {/* Main Content Area */}
            <Box sx={styles.mainContent}>
                {/* Game Table */}

                <main id={`game-table-root-${sidebarOpen}`} style={{
                    width: `calc(100% - ${sidebarOpen ? 'min(20%, 280px)' : '0px'})`,
                    position: 'relative',
                    display: 'flex',
                    height: '100%',
                    overflow: 'visible',
                    flexDirection: 'column',
                    transition: 'width 0.3s ease-in-out',
                }}>
                    {/* Top Section - Opponent Area */}
                    <Box sx={styles.topSection}>
                        <OpponentCardTray
                            trayPlayer={opponentPlayer}
                            preferenceToggle={handlePreferenceToggle}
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
                            toggleSidebar={toggleSidebar}
                        />
                    </Box>

                    {/* Player Hand - Directly in page */}
                    <Box sx={{
                        position: 'absolute',
                        bottom: '-10%',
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
                            bottom: '-5%',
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
                {/* Overlay Components */}
                <ChatDrawer
                    sidebarOpen={sidebarOpen}
                    toggleSidebar={toggleSidebar}
                />
            </Box>

            <PopupShell sidebarOpen={sidebarOpen} />

            {/* Confetti Animation - triggers when there's a winner */}
            {/* <ConfettiAnimation trigger={winners && winners[0] === gameState.players[connectedPlayer]?.name} /> */}

            {winners && winners[0] === gameState.players[connectedPlayer]?.name && (
                <Confetti
                    style={{ zIndex: 9999 }}
                    width={window.innerWidth}
                    height={window.innerHeight}
                    recycle={false}
                    numberOfPieces={120}
                    tweenDuration={3000}
                />
            )}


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
