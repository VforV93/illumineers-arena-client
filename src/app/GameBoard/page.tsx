'use client';

import { Box, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { OpponentCardTray } from '../_components/Gameboard/OpponentCardTray/OpponentCardTray';
import { Board } from '@/app/_components/Gameboard/Board/Board';
import { PlayerCardTray } from '@/app/_components/Gameboard/PlayerCardTray/PlayerCardTray';
import { useGame } from '../_contexts/Game.context';
import ChatDrawer from '../_components/Gameboard/_subcomponents/Overlays/ChatDrawer/ChatDrawer';
import PopupShell from '../_components/_sharedcomponents/Popup/Popup';
import PreferencesComponent from '../_components/_sharedcomponents/Preferences/PreferencesComponent';
import PlayerHand from '../_components/Gameboard/_subcomponents/PlayerTray/PlayerHand';
import { GamesToWinMode, MatchType } from '../_constants/constants';
import Confetti from 'react-confetti';
import { useSoundHandler } from '../_hooks/useSoundHandler';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { Role } from '../_utils/roleUtils';
import { GameDndProvider } from '../_contexts/GameDnd.context';


export default function GameBoardNewLayout() {
    // const theme = useTheme();
    const router = useRouter();
    const { gameState, connectedPlayer, getOpponent, lobbyState, isSpectator } = useGame();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);
    const [isChatFocused, setIsChatFocused] = useState(false);
    const [userClosedWinScreen, setUserClosedWinScreen] = useState(false);

    const { playWinSound, playGameOverSound } = useSoundHandler();
    const hasPlayedWinSound = useRef(false);

    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const setEndResult = winHistory?.setEndResult || null;
    const isBo3SetComplete = isBo3Mode && !!setEndResult;
    const gameEndedTitleBase = isBo3Mode
        ? (isBo3SetComplete ? 'Best-of-Three Set Ended' : `Game ${currentGameNumber} ended`)
        : 'Game ended';

    // For Custom/Lobby matches, redirect to /lobby when the game is over, unless we're between games in a Bo3 set.
    // "Bo3 between games" = set not complete AND at least one game in the set has been played (between game 1&2 or 2&3).
    // After a "Rematch Best-of-Three" (NewBo3) the set has no games played yet (currentGameNumber 1, no wins) → redirect to lobby.
    const winsPerPlayer = winHistory?.winsPerPlayer ?? {};
    const hasAtLeastOneGameInSet =
        (currentGameNumber >= 2) || Object.values(winsPerPlayer).some((w) => Number(w) > 0);
    const isCustomMatch = lobbyState?.gameType !== undefined && lobbyState.gameType !== MatchType.Quick;
    const isBo3BetweenGames = isBo3Mode && !isBo3SetComplete && hasAtLeastOneGameInSet;
    const shouldRedirectToLobby =
        isCustomMatch &&
        lobbyState &&
        !lobbyState.gameOngoing &&
        !lobbyState.bo3Transitioning &&
        !isBo3BetweenGames;

    useEffect(() => {
        if (shouldRedirectToLobby) {
            router.push('/lobby');
        }
    }, [shouldRedirectToLobby, router]);

    useEffect(() => {
        const hasWinners = !!gameState?.winners.length;
        // open preferences automatically if game ended and user hasn't closed it themselves yet.
        if (hasWinners && !userClosedWinScreen) {
            setPreferenceOpen(true);
        } else if (!hasWinners && userClosedWinScreen) {
            setUserClosedWinScreen(false);
        }
    }, [gameState?.winners, userClosedWinScreen]);

    const prevGameNumber = useRef(currentGameNumber);
    useEffect(() => {
        if (isBo3Mode && currentGameNumber !== prevGameNumber.current) {
            setPreferenceOpen(false);
            setUserClosedWinScreen(false);
            prevGameNumber.current = currentGameNumber;
        }
    }, [currentGameNumber, isBo3Mode]);

    const toggleSidebar = () => {
        localStorage.setItem('sidebarState', !sidebarOpen ? 'true' : 'false');
        setSidebarOpen(!sidebarOpen);
    }

    const handlePreferenceToggle = () => {
        if (!!gameState?.winners.length) {
            setUserClosedWinScreen(true);
        }
        setPreferenceOpen(!isPreferenceOpen);
    };

    // check if game ended already.
    const winners = !!gameState?.winners.length ? gameState.winners : undefined;
    const preferenceTabs = winners ? ['endGame', 'soundOptions'] : ['currentGame', 'soundOptions']

    useEffect(() => {
        if (winners && winners[0] === gameState.players[connectedPlayer]?.name && !hasPlayedWinSound.current) {
            playWinSound();
            hasPlayedWinSound.current = true;
        } else if (winners && winners[0] !== gameState.players[connectedPlayer]?.name && !hasPlayedWinSound.current) {
            playGameOverSound();
            hasPlayedWinSound.current = true;
        }
        // Reset when there's no winner (new game)
        if (!winners) {
            hasPlayedWinSound.current = false;
        }
    }, [gameState?.winners, playWinSound, playGameOverSound, winners, connectedPlayer, gameState?.players]);

    // Get display name for winner (spectator-aware)
    const getWinnerDisplayName = (winnerName: string): string => {
        if (isSpectator && gameState?.players) {
            const player1Name = gameState.players[connectedPlayer]?.user?.username;
            const opponentId = getOpponent(connectedPlayer);
            const player2Name = gameState.players[opponentId]?.user?.username;

            if (winnerName === player1Name) return 'Player 1';
            if (winnerName === player2Name) return 'Player 2';
        }
        return winnerName;
    };

    if (!gameState || !connectedPlayer || (!(connectedPlayer in gameState?.players) && !(connectedPlayer in gameState?.spectators))) {
        return null;
    }

    const opponentPlayer = getOpponent(connectedPlayer);

    const opponentName = gameState.players[opponentPlayer]?.name || 'Opponent';
    const opponentAvatar = gameState.players[opponentPlayer]?.avatar;
    const opponentRole = gameState.players[opponentPlayer]?.role;

    const playerName = gameState.players[connectedPlayer]?.name || 'Player';
    const playerAvatar = gameState.players[connectedPlayer]?.avatar;
    const playerRole = gameState.players[connectedPlayer]?.role;
    const styles = {
        container: {
            display: 'flex',
            height: '100vh',
            width: '100%',
            userSelect: 'none' as const,
            WebkitUserSelect: 'none' as const,
            WebkitTouchCallout: 'none' as const,
            WebkitTapHighlightColor: 'transparent',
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
            // marginBottom: '4px',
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
        playerNames: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 10,
        },

    };

    const isSingleWinner = winners && winners.length === 1;
    const isPlayerWinner = isSingleWinner && winners[0] === gameState.players[connectedPlayer]?.name;

    let preferencesTitle = 'PREFERENCES';
    let preferencesSubtitle: string | undefined;

    if (winners) {
        if (winners.length > 1) {
            preferencesTitle = isBo3Mode
                ? `${gameEndedTitleBase} in a draw`
                : 'Game ended in a draw';
        } else if (!isSpectator) {
            if (isBo3Mode) {
                preferencesTitle = isBo3SetComplete
                    ? (isPlayerWinner ? 'YOU WON THE SET! 🎉' : 'YOU LOST THE SET 😢')
                    : (isPlayerWinner ? `YOU WON GAME ${currentGameNumber}! 🎉` : `YOU LOST GAME ${currentGameNumber} 😢`);
            } else {
                preferencesTitle = isPlayerWinner ? 'YOU WON! 🎉' : 'YOU LOST 😢';
            }
            preferencesSubtitle = `Winner: ${getWinnerDisplayName(winners[0])}`;
        } else {
            preferencesTitle = gameEndedTitleBase;
            preferencesSubtitle = `Winner is ${getWinnerDisplayName(winners[0])}`;
        }
    }

    return (
        <GameDndProvider>
            <Box sx={styles.container} onContextMenu={(e) => e.preventDefault()}>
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
                            {lobbyState?.bo3Transitioning && (
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        inset: 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: 'rgba(0,0,0,0.35)',
                                        zIndex: 20,
                                        color: '#fff',
                                        fontWeight: 700,
                                        fontSize: '1.1rem',
                                    }}
                                >
                                    Preparing next game...
                                </Box>
                            )}
                            {/* Player Names */}
                            <Box sx={styles.playerNames}>
                                <PlayerAvatarWithName name={opponentName} avatar={opponentAvatar} position="top" role={opponentRole as Role} />
                                <PlayerAvatarWithName name={playerName} avatar={playerAvatar} position="bottom" role={playerRole as Role} />
                            </Box>
                            <Board
                                sidebarOpen={sidebarOpen}
                                isChatFocused={isChatFocused}
                            />
                        </Box>

                        {/* Bottom Section - Player Area */}
                        <Box sx={styles.bottomSection}>
                            <PlayerCardTray
                                trayPlayer={connectedPlayer}
                                sidebarOpen={sidebarOpen}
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
                                isOpponent={false}
                            />
                        </Box>
                    </main>
                    {/* Overlay Components */}
                    <ChatDrawer
                        sidebarOpen={sidebarOpen}
                        toggleSidebar={toggleSidebar}
                        setIsFocused={setIsChatFocused}
                    />
                </Box>

                <PopupShell sidebarOpen={sidebarOpen} />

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
                    title={preferencesTitle}
                    subtitle={preferencesSubtitle}
                    titleVariant={winners ? 'gameEnd' : 'default'}
                />
            </Box>
        </GameDndProvider>
    );
}


interface PlayerAvatarWithNameProps {
    name: string;
    avatar?: string;
    position: 'top' | 'bottom';
    role?: Role;
}

function PlayerAvatarWithName({ name, avatar, position, role = Role.Common }: PlayerAvatarWithNameProps) {
    const styles = {
        container: {
            position: 'absolute',
            [position]: '-2rem',
            right: '0.5rem',
            display: 'flex',
            flexDirection: 'row-reverse',
            alignItems: 'center',
            overflow: 'hidden',
            borderRadius: '50px',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            width: '3.5rem',
            height: '3.5rem',
            transition: 'width 0.3s ease-in-out, padding-left 0.3s ease-in-out',
            cursor: 'pointer',
            pointerEvents: 'auto',
            '&:hover': {
                width: 'auto',
                transition: 'scale 0.3s ease-in-out, padding-left 0.3s ease-in-out',
                scale: '1.1',
                paddingLeft: '1rem',
            },
        },
        avatar: {
            width: '3rem',
            height: '3rem',
            margin: '0.25rem',
            flexShrink: 0,
        },
        nameContainer: {
            display: 'flex',
            alignItems: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: '0',
            opacity: 0,
            transition: 'max-width 0.3s ease-in-out, opacity 0.3s ease-in-out, margin-right 0.3s ease-in-out',
            marginRight: '0',
        },
        name: {
            color: 'white',
            fontSize: '0.9rem',
            fontWeight: 'bold',
            paddingRight: '0.5rem',
        },
    };

    return (
        <Box
            sx={{
                ...styles.container,
                '&:hover .name-content': {
                    maxWidth: '200px',
                    opacity: 1,
                },
            }}
        >
            <PlayerAvatar avatar={avatar} size="3rem" sx={styles.avatar} role={role} />
            <Box className="name-content" sx={styles.nameContainer}>
                <Typography sx={styles.name}>{name}</Typography>
            </Box>
        </Box>
    );
}