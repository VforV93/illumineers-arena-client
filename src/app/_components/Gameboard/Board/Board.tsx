'use client';

import { Box } from '@mui/material';
import PlayBoard from '../_subcomponents/PlayBoard';
import { useGame } from '@/app/_contexts/Game.context';

interface BoardProps {
    sidebarOpen: boolean;
    isChatFocused: boolean;
}

export function Board({ sidebarOpen, isChatFocused }: BoardProps) {
    const { gameState } = useGame();

    if (!gameState) return null;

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
        }
    };

    return (
        <Box sx={styles.container}>

            {/* Game Area */}
            <Box sx={styles.gameArea}>
                <PlayBoard sidebarOpen={sidebarOpen} isChatFocused={isChatFocused} />
            </Box>
        </Box>
    );
}


