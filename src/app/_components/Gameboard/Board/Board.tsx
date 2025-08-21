import React from 'react';
import { Typography, Box, Grid2 as Grid } from '@mui/material';
import { debugBorder } from '@/app/_utils/debug';
import PlayBoard from '../_subcomponents/PlayBoard';
import { IBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import LoreCounter from '../_subcomponents/LoreCounter/LoreCounter';

const Board: React.FC<IBoardProps> = ({
    sidebarOpen,
}) => {
    const { gameState, connectedPlayer, getOpponent, isSpectator } = useGame();
    const { isPortrait } = useScreenOrientation();

    const playerName = gameState.players[connectedPlayer].name;
    const opponentName = gameState.players[getOpponent(connectedPlayer)].name;
    // const playerIds = Object.keys(gameState.players);

    // const opponentId = playerIds.find((id) => id !== connectedPlayer) || '';
    // const titleOpponent = gameState.players[opponentId].user.username;
    // const titleCurrentPlayer = gameState.players[connectedPlayer].user.username;

    // const playerLeader = gameState?.players[connectedPlayer].leader;
    // const playerBase = gameState?.players[connectedPlayer].base;
    // const opponentLeader = gameState?.players[opponentId].leader;
    // const opponentBase = gameState?.players[opponentId].base;


    // ----------------Styles----------------//
    const styles = {
        boardWrapper: {
            height: '100%',
            margin: '0',
            display: 'flex',
            flexDirection: 'row',
        },
        loreLayer: {
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '7vw',
            margin: '0 0.2em',
            gap: '2rem',
        },
        borderLayer: {
            display: 'flex',
            width: '100%',
            height: '100%',
            position: 'absolute',
            pointerEvents: 'none', // make it invisible to mouse
        },
        playLayer: {
            display: 'flex',
            position: 'relative',
            margin: '0 0.2em',
            height: '100%',
            flex: 1,
        },
        columnStyle: {
            position: 'relative',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: '100%',
        },
        leftColumnBorderLeft: {
            background: `
            url('lorcana/border/border-llt.svg') no-repeat left top,
            url('lorcana/border/border-llb.svg') no-repeat left bottom`,
            mixBlendMode: 'soft-light',
            left: '0',
            width: '250px',
            height: '100%',
            position: 'relative',
        },
        leftColumnBorderCenter: {
            flexGrow: 1,
            background: `
            url('lorcana/border/border-ct.svg') repeat-x top,
            url('lorcana/border/border-cb.svg') repeat-x bottom`,
            mixBlendMode: 'soft-light',
            // height: '100%',
            // width: '250px',

            position: 'relative',
        },
        leftColumnBorderRight: {
            background: `
            url('lorcana/border/border-lrt.svg') no-repeat right top,
            url('lorcana/border/border-lrb.svg') no-repeat right bottom`,
            mixBlendMode: 'soft-light',
            width: '50px',
            right: '0',
            height: '100%',
            position: 'relative',
        },
        rightColumnBorderRight: {
            background: `
            url('lorcana/border/border-rrt.svg') no-repeat right top,
            url('lorcana/border/border-rrb.svg') no-repeat right bottom`,
            mixBlendMode: 'soft-light',
            right: '0',
            width: '250px',
            height: '100%',
            position: 'relative',
        },
        rightColumnBorderLeft: {
            background: `
            url('lorcana/border/border-rlt.svg') no-repeat left top,
            url('lorcana/border/border-rlb.svg') no-repeat left bottom`,
            mixBlendMode: 'soft-light',
            left: '0',
            width: '50px',
            height: '100%',
            position: 'relative',
        },
        opponentName: {
            fontSize: '0.8rem',
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            padding: '0.25rem 0.5rem',
            borderRadius: '10%',
            position: 'absolute',
            top: '0.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
        },
        playerName: {
            fontSize: '0.8rem',
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            padding: '0.25rem 0.5rem',
            borderRadius: '10%',
            position: 'absolute',
            bottom: '0.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
        },
    }

    return (
        // Boxes containing border styles are doubled to increase the intensity of the 'soft light' blend mode.
        <Box sx={styles.boardWrapper}>
            <Box sx={styles.columnStyle}>
                <Box sx={styles.loreLayer}>
                    <LoreCounter />
                </Box>
                <Box sx={styles.playLayer}>
                    <Box sx={styles.borderLayer}>
                        <Box sx={styles.leftColumnBorderLeft} />
                        <Box sx={styles.leftColumnBorderRight} />
                        <Box sx={styles.leftColumnBorderCenter} />
                        <Box sx={styles.rightColumnBorderLeft} />
                        <Box sx={styles.rightColumnBorderRight} />
                    </Box>
                    <PlayBoard
                        sidebarOpen={sidebarOpen}
                    />
                </Box>
                <Box sx={styles.opponentName}>{opponentName}</Box>
                <Box sx={styles.playerName}>{playerName}</Box>
            </Box>
        </Box>
    );
};

export default Board;
