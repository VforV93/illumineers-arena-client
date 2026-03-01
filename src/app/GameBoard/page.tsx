'use client';

import { Box, Typography, useMediaQuery } from '@mui/material';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import useHandleCards from '../_components/Gameboard/_subcomponents/useHandleCards';
import { useGame } from '../_contexts/Game.context';
import { GAME_BOARD_LAYOUT_KEY } from '../_constants/constants';
import type { GameBoardLayoutProps } from './GameBoard.types';
import GameBoardDesktop from './GameBoardDesktop';
import GameBoardCompact from './GameBoardCompact';
import GameBoardMobile from './GameBoardMobile';

const GameBoardOldLayout = dynamic(
    () => import('./page.old').then((m) => ({ default: m.default })),
    { ssr: false, loading: () => <GameBoardLoading /> }
);

function GameBoardLoading() {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
            <Typography variant="h5">Loading game...</Typography>
        </Box>
    );
}

export default function GameBoard() {
    const [layoutPreference, setLayoutPreference] = useState<'new' | 'old' | null>(null);

    useEffect(() => {
        const stored = typeof window !== 'undefined' ? localStorage.getItem(GAME_BOARD_LAYOUT_KEY) : null;
        setLayoutPreference((stored === 'old' || stored === 'new') ? stored : 'new');
    }, []);

    if (layoutPreference === null) {
        return <GameBoardLoading />;
    }

    if (layoutPreference === 'old') {
        return <GameBoardOldLayout />;
    }

    return <GameBoardNewLayout />;
}

function GameBoardNewLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [compactSidebarExpanded, setCompactSidebarExpanded] = useState(false);
    const [isPreferenceOpen, setPreferenceOpen] = useState(false);
    const [userClosedWinScreen, setUserClosedWinScreen] = useState(false);

    const isCompact = useMediaQuery('(max-width: 1040px)');
    const isMobile = useMediaQuery('(max-width: 640px)');

    const { gameState, connectedPlayer, getOpponent, isSpectator } = useGame();
    const opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';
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

    useEffect(() => {
        if (winners && !userClosedWinScreen) {
            setPreferenceOpen(true);
        } else if (!winners && userClosedWinScreen) {
            setUserClosedWinScreen(false);
        }
    }, [winners, userClosedWinScreen]);

    const handlePreferenceToggle = () => {
        if (winners) setUserClosedWinScreen(true);
        setPreferenceOpen((open) => !open);
    };

    const getWinnerDisplayName = (winnerName: string): string => {
        if (isSpectator && gameState?.players) {
            const p1 = gameState.players[connectedPlayer]?.user?.username;
            const p2 = gameState.players[opponentPlayer]?.user?.username;
            if (winnerName === p1) return 'Player 1';
            if (winnerName === p2) return 'Player 2';
        }
        return winnerName;
    };

    if (!gameState || !connectedPlayer || !(connectedPlayer in gameState.players)) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <Typography variant="h5">Loading game...</Typography>
            </Box>
        );
    }

    const playerLore = gameState.players[connectedPlayer]?.lore || 0;
    const opponentLore = gameState.players[opponentPlayer]?.lore || 0;
    const playerCardback = gameState?.players[connectedPlayer]?.user?.settings?.cardback || '1';
    const opponentCardback = gameState?.players[opponentPlayer]?.user?.settings?.cardback || '1';
    const playerHand = gameState.players[connectedPlayer]?.cardPiles?.hand || [];
    const opponentHand = gameState.players[opponentPlayer]?.cardPiles?.hand || [];
    const playerInkwell = gameState.players[connectedPlayer]?.cardPiles?.inkwell || [];
    const opponentInkwell = gameState.players[opponentPlayer]?.cardPiles?.inkwell || [];
    const playerAvailableInk = gameState.players[connectedPlayer]?.availableInk ?? 0;
    const opponentAvailableInk = gameState.players[opponentPlayer]?.availableInk ?? 0;
    const playerSelectableInk = playerInkwell.some((item: { selectable?: boolean }) => item.selectable === true);
    const opponentSelectableInk = opponentInkwell.some((item: { selectable?: boolean }) => item.selectable === true);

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
        onCompactSidebarToggle: () => setCompactSidebarExpanded((v) => !v),
        isPreferenceOpen,
        onPreferenceToggle: handlePreferenceToggle,
        getWinnerDisplayName,
    };

    if (isMobile) {
        return <GameBoardMobile {...layoutProps} />;
    }
    if (isCompact) {
        return <GameBoardCompact {...layoutProps} />;
    }
    return <GameBoardDesktop {...layoutProps} />;
}
