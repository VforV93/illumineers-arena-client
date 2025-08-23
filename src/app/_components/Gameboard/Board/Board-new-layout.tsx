'use client';

import { Box, Typography } from '@mui/material';
import PlayBoard from '../_subcomponents/PlayBoard';
import { useGame } from '@/app/_contexts/Game.context';

interface BoardProps {
    sidebarOpen: boolean;
    opponentPlayer: string;
    connectedPlayer: string;
}

export function Board({ sidebarOpen, opponentPlayer, connectedPlayer }: BoardProps) {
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
            borderRadius: '8px',
            border: '1px solid #475569',
            overflow: 'hidden',
        },
        gameArea: {
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            margin: '0 2rem',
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
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontWeight: 'bold',
        },
        playerName: {
            position: 'absolute',
            bottom: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontWeight: 'bold',
        },
        borderDecoration: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: '2px solid #475569',
            borderRadius: '8px',
            pointerEvents: 'none',
        },
    };

    return (
        <Box sx={styles.container}>
            
            {/* Border Decoration */}
            <Box sx={styles.borderDecoration} />
            
            {/* Game Area */}
            <Box sx={styles.gameArea}>
                <PlayBoard sidebarOpen={sidebarOpen} />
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
