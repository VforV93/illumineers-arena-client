'use client';

import { useState } from 'react';
import { Box, IconButton } from '@mui/material';
import { SettingsOutlined, CloseOutlined, BugReport, Fullscreen, FullscreenExit } from '@mui/icons-material';
import { IOpponentCardTrayProps } from '@/app/_components/Gameboard/GameboardTypes';

import { useGame } from '@/app/_contexts/Game.context';
import Inkwell from '../_subcomponents/PlayerTray/Inkwell';
import PlayerHand from '../_subcomponents/PlayerTray/PlayerHand';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useRouter } from 'next/navigation';
import { usePopup } from '@/app/_contexts/Popup.context';
import { v4 as uuidv4 } from 'uuid';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { useFullscreen } from '@/app/_hooks/useFullscreen';

export function OpponentCardTray({ trayPlayer, preferenceToggle }: IOpponentCardTrayProps) {
    const { gameState, connectedPlayer, isSpectator } = useGame();
    const [bugReportOpen, setBugReportOpen] = useState<boolean>(false);
    const { isFullscreen, toggleFullscreen } = useFullscreen();

    const { openPopup } = usePopup();
    // const { isPortrait } = useScreenOrientation();
    const router = useRouter();
    const handleExitButton = () => {
        if (isSpectator) {
            router.push('/');
        } else {
            const popupId = `${uuidv4()}`;
            openPopup('leaveGame', {
                uuid: popupId,
                source: PopupSource.User
            });
        }
    };

    const handleOpenBugReport = () => {
        setBugReportOpen(true);
    };

    const handleCloseBugReport = () => {
        setBugReportOpen(false);
    };

    const activePlayer = gameState.players[connectedPlayer].isActionPhaseActivePlayer;
    const phase = gameState.phase;

    if (!gameState) return null;

    const styles = {
        container: {
            display: 'flex',
            width: '100%',
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            padding: '0 0.3rem',
        },
        opponentTurnAura: {
            height: '10rem',
            width: '100%',
            position: 'absolute',
            top: '-10rem',
            boxShadow: !activePlayer ? '0px 20px 35px var(--initiative-red)' : phase === 'regroup' || phase === 'setup' ? '0px 15px 35px rgba(187, 169, 0, 255)' : 'none',
            transition: 'box-shadow .5s',
            left: '0',
            right: '0',
            marginInline: 'auto',
        },
        leftSection: {
            // width: '178px', // 32 * 4 = 128px (w-32)
            width: '15%',
            minWidth: '178px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column-reverse',
            padding: '4px',
        },
        centerSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'scroll',
            // marginTop: '-3.2px', // As seen in the HTML
        },
        rightSection: {
            width: '192px', // 32 * 4 = 128px (w-32)
            minWidth: '128px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px',
        },
        controlsBox: {
            display: 'flex',
            flexDirection: 'row',
            gap: '8px',
            alignItems: 'center',
        },
        controlButton: {
            color: '#9ca3af',
            '&:hover': {
                color: '#d1d5db',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
        },
    };

    return (
        <>
            <Box sx={styles.opponentTurnAura} />
            <Box sx={styles.container}>
                {/* Left Section - Inkwell */}
                <Box sx={styles.leftSection}>
                    <Inkwell trayPlayer={trayPlayer} />
                </Box>

                {/* Center Section - Player Hand (as opponent) */}
                <Box sx={styles.centerSection}>
                    <PlayerHand
                        clickDisabled={true}
                        cards={gameState.players[trayPlayer]?.cardPiles['hand'] || []}
                        isOpponent
                    />
                </Box>

                {/* Right Section - Controls */}
                <Box sx={styles.rightSection}>
                    <Box sx={styles.controlsBox}>
                        <IconButton sx={styles.controlButton}>
                            <BugReport onClick={handleOpenBugReport} sx={{ cursor: 'pointer' }} />
                        </IconButton>
                        <IconButton sx={styles.controlButton}>
                            <SettingsOutlined onClick={preferenceToggle} sx={{ cursor: 'pointer' }} />
                        </IconButton>
                        <IconButton
                            sx={styles.controlButton}
                            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                            onClick={toggleFullscreen}
                        >
                            {isFullscreen ? <FullscreenExit /> : <Fullscreen />}
                        </IconButton>
                        <IconButton sx={styles.controlButton}>
                            <CloseOutlined onClick={handleExitButton} sx={{ cursor: 'pointer' }} />
                        </IconButton>
                    </Box>
                </Box>
            </Box>
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
        </>
    );
}
