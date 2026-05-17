'use client';

import { Box, Typography, useMediaQuery } from '@mui/material';
import { useState, useEffect, useRef, useCallback } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import Confetti from 'react-confetti';
import DragPreviewLayer from '../_components/Gameboard/DragPreviewLayer';
import { DragArrowProvider } from '../_contexts/DragArrow.context';
import { DropHighlightProvider } from '../_contexts/DropHighlight.context';
import useHandleCards from '../_components/Gameboard/_subcomponents/useHandleCards';
import { useGame } from '../_contexts/Game.context';
import { useRouter, useSearchParams } from 'next/navigation';
import { MatchType } from '../_constants/constants';
import { DEFAULT_BACKGROUND_STORAGE_KEY, DEFAULT_CARDBACK_STORAGE_KEY } from '../_constants/defaultCardback';

import { useSoundHandler } from '../_hooks/useSoundHandler';
import { GamesToWinMode } from '../_constants/constants';
import type { GameBoardLayoutProps } from './GameBoard.types';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { ConnectionStatusBanner } from '../_components/_sharedcomponents/ConnectionStatusBanner/ConnectionStatusBanner';
import { ReconnectingOverlay } from '../_components/_sharedcomponents/ReconnectingOverlay/ReconnectingOverlay';
import GameBoardDesktop from './GameBoardDesktop';
import GameBoardCompact from './GameBoardCompact';
import GameBoardMobile from './GameBoardMobile';
import GameBoardDeepTrouble from './GameBoardDeepTrouble';

export default function GameBoard() {
    useEffect(() => {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        return () => {
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
        };
    }, []);

    const isTouchDevice = () =>
        typeof window !== 'undefined' &&
        ('ontouchstart' in window ||
            navigator.maxTouchPoints > 0 ||
            // @ts-expect-error legacy IE/Edge
            navigator.msMaxTouchPoints > 0);

    const isTouch = isTouchDevice();
    const backend = isTouch ? TouchBackend : HTML5Backend;
    const dndOptions = isTouch
        ? {
              enableMouseEvents: true,
              delayTouchStart: 0,
              touchSlop: 8,
              // Quasi-orizzontale = scroll (mano), non avvio drag. Angolo = atan2(dy,dx)*180/π + 180
              // (vedi react-dnd-touch-backend inAngleRanges).
              // Solo quasi-orizzontale: 135° = diagonale verso l’alto (drag tipico) e finiva in _isScrolling.
              scrollAngleRanges: [
                  { start: 168, end: 192 },
                  { start: 348, end: 360 },
                  { start: 0, end: 12 },
              ],
          }
        : undefined;

    return (
        <DndProvider backend={backend} options={dndOptions}>
            <DragArrowProvider>
                <DropHighlightProvider>
                    <GameBoardNewLayout />
                    <DragPreviewLayer />
                </DropHighlightProvider>
            </DragArrowProvider>
        </DndProvider>
    );
}

function GameBoardNewLayout() {
    const router = useRouter();

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [compactSidebarExpanded, setCompactSidebarExpanded] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);
    const [userClosedWinScreen, setUserClosedWinScreen] = useState(false);

    const { playWinSound, playGameOverSound } = useSoundHandler();
    const hasPlayedWinSound = useRef(false);

    const isPortrait = useMediaQuery('(orientation: portrait)');
    const isCompact = useMediaQuery('(max-width: 1040px)') || isPortrait;
    const isMobile = useMediaQuery('(max-width: 640px)');

    const searchParams = useSearchParams();
    const lobbyId = searchParams.get('lobbyId');
    const gameId = searchParams.get('gameId');

    const { data: activeGameData, isFetched: activeGameFetched } = useActiveGameQuery();

    const [readyToRedirect, setReadyToRedirect] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setReadyToRedirect(true), 5_000);
        return () => clearTimeout(timer);
    }, []);

    const { gameState, connectedPlayer, getOpponent, isSpectator, lobbyState, connectionStatus, latencyMs } = useGame();

    const handleConnectionTimeout = useCallback(() => {
        router.replace('/');
    }, [router]);

    // Redirect to home when there is clearly no game to display.
    // A 5-second grace period is applied so Socket.IO has time to deliver the
    // first gamestate event and the backend has time to finish creating the lobby
    // before the HTTP probe is treated as definitive.
    useEffect(() => {
        if (
            readyToRedirect &&
            activeGameFetched &&
            !lobbyId &&
            !gameId &&
            !gameState &&
            activeGameData?.hasActiveGame === false
        ) {
            router.push('/');
        }
    }, [readyToRedirect, activeGameFetched, lobbyId, gameId, gameState, activeGameData, router]);
    // DeepTrouble: every human should always see Ursula across the top of the board,
    // regardless of their seat. Override the default getOpponent() (next-seat) mapping
    // by looking up Ursula's seat name from gameState.players.
    const isDeepTroubleMode = (gameState as any)?.gameMode === 'deep-trouble';
    let opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';
    if (isDeepTroubleMode && gameState?.players) {
        const ursulaEntry = Object.entries(gameState.players).find(
            ([, p]: [string, any]) => p?.user?.id === 'ursula_deep_trouble'
        );
        if (ursulaEntry) {
            opponentPlayer = ursulaEntry[0];
        }
    }
    const {
        displayPlayerCharacters,
        displayPlayerItems,
        displayPlayerLocations,
        displayOpponentCharacters,
        displayOpponentItems,
        displayOpponentLocations,
        playerLocationsGrouped,
        opponentLocationsGrouped,
        newShiftedParentIds,
    } = useHandleCards({ gameState, connectedPlayer: connectedPlayer ?? '', opponentPlayer });

    const winners = gameState?.winners?.length ? gameState.winners : undefined;
    const preferenceTabs = winners ? ['endGame', 'soundOptions'] : ['currentGame', 'soundOptions'];

    const winHistory = lobbyState?.winHistory;
    const isBo3Mode = winHistory?.gamesToWinMode === GamesToWinMode.BestOfThree;
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const setEndResult = winHistory?.setEndResult ?? null;
    const isBo3SetComplete = isBo3Mode && !!setEndResult;
    const gameEndedTitleBase = isBo3Mode
        ? (isBo3SetComplete ? 'Best-of-Three Set Ended' : `Game ${currentGameNumber} ended`)
        : 'Game ended';


    useEffect(() => {
        if (lobbyState && !lobbyState.gameOngoing && !lobbyState.bo3Transitioning &&
            lobbyState.gameType !== MatchType.Quick && !lobbyState.isBotGame
        ) {
            router.push('/lobby');
        }
    }, [lobbyState, router]);

    useEffect(() => {
        if (winners && !userClosedWinScreen) {
            setPreferenceOpen(true);
        } else if (!winners && userClosedWinScreen) {
            setUserClosedWinScreen(false);
        }
    }, [winners, userClosedWinScreen]);
    // Close the game ended modal when a new Bo3 game starts (game number changes)
    const prevGameNumber = useRef(currentGameNumber);

    useEffect(() => {
        if (isBo3Mode && currentGameNumber !== prevGameNumber.current) {
            setPreferenceOpen(false);
            setUserClosedWinScreen(false);
            prevGameNumber.current = currentGameNumber;
        }
    }, [currentGameNumber, isBo3Mode]);

    // For spectators: close the end-game panel when the new Bo3 game starts.
    // Spectators don't receive lobbyState, so currentGameNumber never changes for them.
    // Instead, detect the new game by watching winners clear from truthy → falsy.
    const prevWinnersRef = useRef(winners);
    useEffect(() => {
        const hadWinners = !!prevWinnersRef.current?.length;
        const hasWinners = !!winners?.length;
        if (isSpectator && hadWinners && !hasWinners) {
            setPreferenceOpen(false);
            setUserClosedWinScreen(false);
        }
        prevWinnersRef.current = winners;
    }, [winners, isSpectator]);


    useEffect(() => {
        if (!gameState?.players || connectedPlayer == null) return;
        const playerName = gameState.players[connectedPlayer]?.name;
        if (winners && winners[0] === playerName && !hasPlayedWinSound.current) {
            playWinSound();
            hasPlayedWinSound.current = true;
        } else if (winners && winners[0] !== playerName && !hasPlayedWinSound.current) {
            playGameOverSound();
            hasPlayedWinSound.current = true;
        }
        if (!winners) {
            hasPlayedWinSound.current = false;
        }
    }, [gameState?.winners, gameState?.players, connectedPlayer, winners, playWinSound, playGameOverSound]);

    const handlePreferenceToggle = () => {
        if (winners) setUserClosedWinScreen(true);
        setPreferenceOpen((open) => !open);
    };

    const isSingleWinner = winners && winners.length === 1;
    const isPlayerWinner = isSingleWinner && winners[0] === gameState?.players[connectedPlayer]?.name;
    const gameEndState = winners
        ? {
              winners,
              isBo3Mode,
              isBo3SetComplete,
              isPlayerWinner,
              currentGameNumber,
              gameEndedTitleBase,
              isSpectator,
          }
        : undefined;

    const connectionChrome = (
        <>
            <ConnectionStatusBanner latencyMs={latencyMs} connectionStatus={connectionStatus} />
            <ReconnectingOverlay connectionStatus={connectionStatus} onTimeout={handleConnectionTimeout} />
        </>
    );

    if (!gameState || !connectedPlayer || !(connectedPlayer in gameState.players)) {
        return (
            <>
                {connectionChrome}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100dvh' }}>
                    <Typography variant="h5">Loading game...</Typography>
                </Box>
            </>
        );
    }

    const playerLore = gameState.players[connectedPlayer]?.lore || 0;
    const opponentLore = gameState.players[opponentPlayer]?.lore || 0;
    const playerCardback = gameState?.players[connectedPlayer]?.user?.settings?.cardback || DEFAULT_CARDBACK_STORAGE_KEY;
    const opponentCardback = gameState?.players[opponentPlayer]?.user?.settings?.cardback || DEFAULT_CARDBACK_STORAGE_KEY;
    const playerBackground = gameState?.players[connectedPlayer]?.user?.settings?.background || DEFAULT_BACKGROUND_STORAGE_KEY;
    const opponentBackground = gameState?.players[opponentPlayer]?.user?.settings?.background || DEFAULT_BACKGROUND_STORAGE_KEY;
    const playerHand = gameState.players[connectedPlayer]?.cardPiles?.hand || [];
    const opponentHand = gameState.players[opponentPlayer]?.cardPiles?.hand || [];
    const playerInkwell = gameState.players[connectedPlayer]?.cardPiles?.inkwell || [];
    const opponentInkwell = gameState.players[opponentPlayer]?.cardPiles?.inkwell || [];
    const playerAvailableInk = gameState.players[connectedPlayer]?.availableInk ?? 0;
    const opponentAvailableInk = gameState.players[opponentPlayer]?.availableInk ?? 0;
    const playerSelectableInk = playerInkwell.some((item: { selectable?: boolean }) => item.selectable === true);
    const opponentSelectableInk = opponentInkwell.some((item: { selectable?: boolean }) => item.selectable === true);

    const playerDeckCount = gameState?.players[connectedPlayer].numCardsInDeck;
    const opponentDeckCount = gameState?.players[opponentPlayer].numCardsInDeck;

    const promptTitle: string = gameState?.players[connectedPlayer].promptState.promptTitle || '';
    const menuTitle: string = gameState?.players[connectedPlayer].promptState.menuTitle || '';
    const hideMenuTitle: boolean = (gameState?.players[connectedPlayer].promptState.hideMenuTitle || menuTitle === '') || false;


    const isActivePlayer = gameState.players[connectedPlayer].isActivePlayer;
    const activeBackground = isActivePlayer ? playerBackground : opponentBackground;
    const phase = gameState.phase;
    const isSetupOrRegroup = phase === 'regroup' || phase === 'setup';

    const opponentAuraBoxShadow = !isActivePlayer
        ? '0px 20px 35px var(--initiative-red)'
        : isSetupOrRegroup
        ? '0px 15px 35px rgba(187, 169, 0, 255)'
        : 'none';

    const playerAuraBoxShadow = isActivePlayer
        ? '0px -20px 35px var(--initiative-blue)'
        : isSetupOrRegroup
        ? '0px -15px 35px rgba(187, 169, 0, 255)'
        : 'none';

    const layoutProps: GameBoardLayoutProps = {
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
        onCompactSidebarToggle: () => setCompactSidebarExpanded((v) => !v),
        isPreferenceOpen,
        onPreferenceToggle: handlePreferenceToggle,
        gameEndState,
        promptTitle,
        menuTitle,
        hideMenuTitle,
        playerDeckCount,
        opponentDeckCount,
    };

    const showConfetti = winners && winners.length === 1 && winners[0] === gameState.players[connectedPlayer]?.name;

    const isDeepTrouble = (gameState as any)?.gameMode === 'deep-trouble';
    const LayoutComponent = isDeepTrouble
        ? GameBoardDeepTrouble
        : isMobile ? GameBoardMobile : isCompact ? GameBoardCompact : GameBoardDesktop;
    return (
        <>
            {connectionChrome}
            {showConfetti && (
                <Confetti
                    style={{ zIndex: 9999 }}
                    width={typeof window !== 'undefined' ? window.innerWidth : 0}
                    height={typeof window !== 'undefined' ? window.innerHeight : 0}
                    recycle={false}
                    numberOfPieces={120}
                    tweenDuration={3000}
                />
            )}
            <LayoutComponent {...layoutProps} />
        </>
    );
}
