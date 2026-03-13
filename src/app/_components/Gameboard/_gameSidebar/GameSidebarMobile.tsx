'use client';

import { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { SettingsOutlined, Flag, BugReport, Fullscreen, FullscreenExit } from '@mui/icons-material';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useRouter } from 'next/navigation';
import { Role } from '@/app/_utils/roleUtils';
import { v4 as uuidv4 } from 'uuid';
import LoreCounter from '@/app/_components/Gameboard/LoreCounter';
import {
    formatTime,
    controlButtonSx,
    useShowPassButton,
    useGameSidebarData,
    usePassConfirmation,
    GameSidebarFullOverlay,
} from './GameSidebarShared';
import { useFullscreen } from '@/app/_hooks/useFullscreen';

export interface GameSidebarMobileProps {
    /** open = overlay visible (from top bar expand) */
    open: boolean;
    /** 'top' = opponent bar (or overlay when open), 'bottom' = player bar */
    mobileBarPosition: 'top' | 'bottom';
    onToggle: () => void;
    setIsFocused?: (focused: boolean) => void;
    preferenceToggle?: () => void;
    playerLore?: number;
    opponentLore?: number;
}

const mobileBarStyles = {
    bar: {
        width: '100%',
        height: '3.5rem',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'row' as const,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.6rem',
        padding: '0 0.75rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    barTop: { borderBottom: '1px solid rgba(255, 255, 255, 0.1)', borderTop: 'none' },
    barBottom: { borderTop: '1px solid rgba(255, 255, 255, 0.1)', borderBottom: 'none' },
    barLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        flex: 1,
        minWidth: 0,
    },
    barRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem',
        flexShrink: 0,
        '& .MuiSvgIcon-root': { fontSize: '1.5rem' },
    },
    barAvatar: { flexShrink: 0 },
    barName: {
        color: 'white',
        fontWeight: 600,
        fontSize: '1.15rem',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap' as const,
    },
    expandButton: {
        width: '4rem',
        height: '4rem',
        borderRadius: '50%',
        backgroundColor: 'rgba(99, 102, 241, 0.3)',
        border: '0.25rem solid rgba(99, 102, 241, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        flexShrink: 0,
        '&:hover': { backgroundColor: 'rgba(99, 102, 241, 0.5)', transform: 'scale(1.1)' },
    },
};

export default function GameSidebarMobile({
    open,
    mobileBarPosition,
    onToggle,
    setIsFocused,
    preferenceToggle,
    playerLore = 0,
    opponentLore = 0,
}: GameSidebarMobileProps) {
    const [chatMessage, setChatMessage] = useState('');
    const { sendGameMessage, isSpectator } = useGame();
    const {
        playerName,
        playerAvatar,
        playerRole,
        opponentName,
        opponentAvatar,
        opponentRole,
        playerTimeRemaining,
        opponentTimeRemaining,
        playerCountdown,
        opponentCountdown,
        playerTimerSx,
        gameState,
        playerState,
    } = useGameSidebarData();
    const { show: showPassButton, passButton } = useShowPassButton(playerState);
    const { passImmediately, passConfirmDialog } = usePassConfirmation(sendGameMessage);

    const { openPopup } = usePopup();
    const router = useRouter();
    const [bugReportOpen, setBugReportOpen] = useState(false);

    const handleExitButton = () => {
        if (isSpectator) router.push('/');
        else openPopup('leaveGame', { uuid: uuidv4(), source: PopupSource.User });
    };
    const handleOpenBugReport = () => setBugReportOpen(true);
    const handleCloseBugReport = () => setBugReportOpen(false);
    const handleGameChat = () => {
        const trimmed = chatMessage.trim();
        if (!trimmed) return;
        sendGameMessage(['chat', trimmed]);
        setChatMessage('');
    };

    const { isFullscreen, toggleFullscreen } = useFullscreen();

    const controlsButtons = (
        <>
            <IconButton size="small" onClick={handleOpenBugReport} sx={controlButtonSx} aria-label="Bug report">
                <BugReport fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={() => preferenceToggle?.()} sx={controlButtonSx} aria-label="Preferences">
                <SettingsOutlined fontSize="small" />
            </IconButton>
            <IconButton
                size="small"
                onClick={toggleFullscreen}
                sx={controlButtonSx}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
                {isFullscreen ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
            </IconButton>
            <IconButton size="small" onClick={handleExitButton} sx={controlButtonSx} aria-label="Exit">
                <Flag fontSize="small" />
            </IconButton>
        </>
    );

    const playersSectionContent = (
        <Box sx={{ padding: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', marginBottom: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.15)' }}>
                <PlayerAvatar avatar={playerAvatar} size="3rem" role={playerRole as Role} />
                <Typography sx={{ flex: 1, fontWeight: 500, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{playerName}</Typography>
                {playerTimeRemaining !== undefined && playerCountdown !== undefined && playerCountdown >= 0 && (
                    <Typography sx={playerTimerSx}>{formatTime(playerCountdown)}</Typography>
                )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', marginBottom: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                <PlayerAvatar avatar={opponentAvatar} size="3rem" role={opponentRole as Role} />
                <Typography sx={{ flex: 1, fontWeight: 500, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opponentName}</Typography>
                {opponentTimeRemaining !== undefined && opponentCountdown !== undefined && opponentCountdown >= 0 && (
                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'rgba(255, 255, 255, 0.5)', marginLeft: 'auto', marginBottom: 0 }}>{formatTime(opponentCountdown)}</Typography>
                )}
            </Box>
        </Box>
    );

    const chatSectionContent = (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <Box sx={{ padding: '1rem 1rem 0.5rem 1rem' }}>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Chat</Typography>
            </Box>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                <Chat chatHistory={gameState?.messages ?? []} chatMessage={chatMessage} setChatMessage={setChatMessage} handleChatSubmit={handleGameChat} setIsFocused={setIsFocused} />
            </Box>
        </Box>
    );

    const passFooterContent = (
        <Box sx={{ padding: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {showPassButton && passButton && (
                <AppButton variant="pass" onClick={() => passImmediately(passButton)} disabled={passButton.disabled} className="w-full min-w-0">
                    {passButton.text} (␣)
                </AppButton>
            )}
        </Box>
    );

    const isTopBar = mobileBarPosition === 'top';

    if (open && !isTopBar) return null;
    if (open && isTopBar) {
        return (
            <>
                <GameSidebarFullOverlay onClose={onToggle} controlsButtons={controlsButtons}>
                    {playersSectionContent}
                    {chatSectionContent}
                    {passFooterContent}
                </GameSidebarFullOverlay>
                <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
                {passConfirmDialog}
            </>
        );
    }

    return (
        <>
            <Box sx={{ ...mobileBarStyles.bar, ...(isTopBar ? mobileBarStyles.barTop : mobileBarStyles.barBottom) }}>
                <Box sx={mobileBarStyles.barLeft}>
                    {isTopBar ? (
                        <>
                            <LoreCounter count={opponentLore} isCompact isOpponent />
                            <Box sx={mobileBarStyles.barAvatar}>
                                <PlayerAvatar avatar={opponentAvatar} size="3rem" role={opponentRole as Role} />
                            </Box>
                            <Typography sx={mobileBarStyles.barName}>{opponentName}</Typography>
                        </>
                    ) : (
                        <>
                            <LoreCounter count={playerLore} isCompact />
                            <Box sx={mobileBarStyles.barAvatar}>
                                <PlayerAvatar avatar={playerAvatar} size="3rem" role={playerRole as Role} />
                            </Box>
                            <Typography sx={mobileBarStyles.barName}>{playerName}</Typography>
                        </>
                    )}
                </Box>
                <Box sx={mobileBarStyles.barRight}>
                    {isTopBar ? (
                        <>
                            {opponentTimeRemaining !== undefined && opponentCountdown !== undefined && opponentCountdown >= 0 && (
                                <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.6)', marginBottom: 0 }}>{formatTime(opponentCountdown)}</Typography>
                            )}
                            {controlsButtons}
                            <Box sx={{ ...mobileBarStyles.expandButton, '& .MuiSvgIcon-root': { fontSize: '1.5rem' } }} onClick={onToggle} role="button" aria-label="Apri sidebar">
                                <ChevronLeftIcon />
                            </Box>
                        </>
                    ) : (
                        <>
                            {playerTimeRemaining !== undefined && playerCountdown !== undefined && playerCountdown >= 0 && (
                                <Typography sx={{ ...playerTimerSx, fontSize: '0.9rem', marginRight: '1rem' }}>{formatTime(playerCountdown)}</Typography>
                            )}
                            {showPassButton && passButton && (
                                <AppButton variant="pass" onClick={() => passImmediately(passButton)} disabled={passButton.disabled} style={{ fontSize: '0.75rem', padding: '0.35rem 1rem', minWidth: 'auto' }}>
                                    {passButton.text}
                                </AppButton>
                            )}
                        </>
                    )}
                </Box>
            </Box>
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
            {passConfirmDialog}
        </>
    );
}
