'use client';

import { Box, Typography } from '@mui/material';
import PlayBoard from '../_subcomponents/PlayBoard';
import { useGame } from '@/app/_contexts/Game.context';

interface BoardProps {
    sidebarOpen: boolean;
    opponentPlayer: string;
    connectedPlayer: string;
    isChatFocused: boolean;
}

export function Board({ sidebarOpen, opponentPlayer, connectedPlayer, isChatFocused }: BoardProps) {
    const { gameState } = useGame();

    if (!gameState) return null;

    const opponentName = gameState.players[opponentPlayer]?.name || 'Opponent';
    const playerName = gameState.players[connectedPlayer]?.name || 'Player';

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            padding: '0 0.3rem',
        },
        gameArea: {
            flex: 1,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            margin: '0',
            backgroundColor: 'transparent',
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
        opponentName: {
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontSize: '0.9rem',
            fontWeight: 'bold',
        },
        playerName: {
            position: 'absolute',
            bottom: '0.5rem',
            right: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontSize: '0.9rem',
            fontWeight: 'bold',
        },
    };

    return (
        <Box sx={styles.container}>
                        
            {/* Game Area */}
            <Box sx={styles.gameArea}>
                <PlayBoard sidebarOpen={sidebarOpen} isChatFocused={isChatFocused} />
            </Box>
            
            {/* Player Names */}
            <Box sx={styles.playerNames}>
                <Box sx={styles.opponentName}>
                    {opponentName}
                </Box>
                <Box sx={styles.playerName}>
                    {playerName}
                </Box>
            </Box>
        </Box>
    );
}
