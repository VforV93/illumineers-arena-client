'use client';

import { useState, type MouseEvent } from 'react';
import { Box, Typography, IconButton, keyframes, Popover } from '@mui/material';
import { useOpponentChatNotification } from '@/app/_hooks/useOpponentChatNotification';

const pulseChat = keyframes`
  0%   { background: transparent; color: white; }
  50%  { background: rgba(189,198,17,0.6); box-shadow: 0 0 16px rgba(172,220,0,0.7); color: white; }
  100% { background: transparent; color: white; }
`;
import { SettingsOutlined, Flag, BugReport, ExitToApp, Fullscreen, FullscreenExit, ChatBubbleOutline } from '@mui/icons-material';
import Snackbar from '@mui/material/Snackbar';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { Role } from '@/app/_utils/roleUtils';
import { v4 as uuidv4 } from 'uuid';
import LoreCounter from '@/app/_components/Gameboard/LoreCounter';
import { controlButtonSx, useGameSidebarData, GameSidebarFullOverlay } from './GameSidebarShared';
import { SpectatorBadge } from './SpectatorBadge';
import { useFullscreen } from '@/app/_hooks/useFullscreen';
import CardActionTrayNew from '../_subcomponents/PlayerTray/CardActionTrayNew';
import { formatTime } from '../../_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import UndoControls from '@/app/_components/Gameboard/_subcomponents/UndoControls';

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
    /** Hide names in the top/bottom bars; tap avatar to show name in a popover */
    hidePlayerNames?: boolean;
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
    hidePlayerNames = false,
}: GameSidebarMobileProps) {
    const [chatMessage, setChatMessage] = useState('');
    const [nameAnchorEl, setNameAnchorEl] = useState<HTMLElement | null>(null);
    const [namePopoverText, setNamePopoverText] = useState('');
    const { sendGameMessage, isSpectator, undoEnabled, snapshotData, connectedPlayer } = useGame();
    const { shouldAnimate: chatShouldAnimate } = useOpponentChatNotification(open);
    const {
        playerName,
        playerAvatar,
        playerRole,
        opponentName,
        opponentAvatar,
        opponentRole,
        playerTimer,
        opponentTimer,
        playerTimerSx,
        gameState,
    } = useGameSidebarData();

    const { openPopup } = usePopup();
    const [bugReportOpen, setBugReportOpen] = useState(false);
    const [fullscreenSnackbarOpen, setFullscreenSnackbarOpen] = useState(false);

    const handleExitButton = () => {
        openPopup('leaveGame', { uuid: uuidv4(), source: PopupSource.User });
    };
    const handleOpenBugReport = () => setBugReportOpen(true);
    const handleCloseBugReport = () => setBugReportOpen(false);
    const handleGameChat = () => {
        const trimmed = chatMessage.trim();
        if (!trimmed) return;
        sendGameMessage(['chat', trimmed]);
        setChatMessage('');
    };

    const { isFullscreen, isSupported: fullscreenSupported, toggleFullscreen } = useFullscreen();

    const spectatorCount = gameState?.spectators?.length ?? 0;

    const openNamePopover = (el: HTMLElement, name: string) => {
        setNameAnchorEl(el);
        setNamePopoverText(name);
    };
    const closeNamePopover = () => {
        setNameAnchorEl(null);
        setNamePopoverText('');
    };

    const controlsButtons = (showAllButtons: boolean) => (
        <>
            {showAllButtons && !isSpectator && (
                <IconButton size="small" onClick={handleOpenBugReport} sx={controlButtonSx} aria-label="Bug report">
                    <BugReport fontSize="small" />
                </IconButton>
            )}
            <IconButton size="small" onClick={() => preferenceToggle?.()} sx={controlButtonSx} aria-label="Preferences">
                <SettingsOutlined fontSize="small" />
            </IconButton>
            <IconButton
                size="small"
                onClick={fullscreenSupported ? toggleFullscreen : () => setFullscreenSnackbarOpen(true)}
                sx={controlButtonSx}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
                {isFullscreen ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
            </IconButton>
            {showAllButtons && (
                <IconButton size="small" onClick={handleExitButton} sx={controlButtonSx} aria-label="Exit">
                    {isSpectator ? <ExitToApp fontSize="small" /> : <Flag fontSize="small" />}
                </IconButton>
            )}
            {showAllButtons && spectatorCount > 0 && <SpectatorBadge count={spectatorCount} />}
        </>
    );

    const playersSectionContent = (
        <Box sx={{ padding: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', marginBottom: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.15)' }}>
                <PlayerAvatar
                    avatar={playerAvatar}
                    displayName={playerName}
                    size="3rem"
                    role={playerRole}
                />
                <Typography sx={{ flex: 1, fontWeight: 500, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{playerName}</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {playerTimer.remaining !== undefined && !playerTimer.paused && (
                        <Typography sx={playerTimerSx}>{formatTime(playerTimer.countdown)}</Typography>
                    )}
                </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', marginBottom: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                <PlayerAvatar
                    avatar={opponentAvatar}
                    displayName={opponentName}
                    size="3rem"
                    role={opponentRole}
                />
                <Typography sx={{ flex: 1, fontWeight: 500, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opponentName}</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {opponentTimer.remaining !== undefined && !opponentTimer.paused && (
                        <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'rgba(255, 255, 255, 0.5)', marginBottom: 0 }}>{formatTime(opponentTimer.countdown)}</Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );

    const chatSectionContent = (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                <Chat chatHistory={gameState?.messages ?? []} chatMessage={chatMessage} setChatMessage={setChatMessage} handleChatSubmit={handleGameChat} setIsFocused={setIsFocused} />
            </Box>
        </Box>
    );

    const isTopBar = mobileBarPosition === 'top';

    if (open && !isTopBar) return null;
    if (open && isTopBar) {
        return (
            <>
                <GameSidebarFullOverlay onClose={onToggle} controlsButtons={controlsButtons(true)}>
                    {playersSectionContent}
                    {chatSectionContent}
                </GameSidebarFullOverlay>
                <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
                <Snackbar
                    open={fullscreenSnackbarOpen}
                    autoHideDuration={4000}
                    onClose={() => setFullscreenSnackbarOpen(false)}
                    message="Tap Share → Add to Home Screen for fullscreen"
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                />
            </>
        );
    }

    const namePopover = hidePlayerNames ? (
        <Popover
            open={Boolean(nameAnchorEl)}
            anchorEl={nameAnchorEl}
            onClose={closeNamePopover}
            disableScrollLock
            elevation={0}
            anchorOrigin={{ vertical: isTopBar ? 'bottom' : 'top', horizontal: 'center' }}
            transformOrigin={{ vertical: isTopBar ? 'top' : 'bottom', horizontal: 'center' }}
            slotProps={{
                paper: {
                    sx: {
                        zIndex: 2100,
                        px: 2,
                        py: 1,
                        maxWidth: 'min(90vw, 20rem)',
                        bgcolor: 'rgba(12, 12, 14, 0.96)',
                        color: 'common.white',
                    },
                },
            }}
        >
            <Typography sx={{ fontWeight: 600, wordBreak: 'break-word', color: 'inherit' }}>{namePopoverText}</Typography>
        </Popover>
    ) : null;

    return (
        <>
            {namePopover}
            <Box sx={{ ...mobileBarStyles.bar, ...(isTopBar ? mobileBarStyles.barTop : mobileBarStyles.barBottom) }}>
                <Box sx={mobileBarStyles.barLeft}>
                    {isTopBar ? (
                        <>
                            <LoreCounter count={opponentLore} isCompact isOpponent />
                            <Box
                                sx={{
                                    ...mobileBarStyles.barAvatar,
                                    ...(hidePlayerNames
                                        ? {
                                              cursor: 'pointer',
                                              borderRadius: '50%',
                                              flexShrink: 0,
                                              border: 'none',
                                              background: 'transparent',
                                              padding: 0,
                                              color: 'inherit',
                                          }
                                        : {}),
                                }}
                                component={hidePlayerNames ? 'button' : 'div'}
                                type={hidePlayerNames ? 'button' : undefined}
                                onClick={
                                    hidePlayerNames
                                        ? (e: MouseEvent<HTMLElement>) => {
                                              e.stopPropagation();
                                              openNamePopover(e.currentTarget, opponentName);
                                          }
                                        : undefined
                                }
                                aria-label={hidePlayerNames ? `Show ${opponentName}` : undefined}
                            >
                                <PlayerAvatar
                                    avatar={opponentAvatar}
                                    displayName={opponentName}
                                    size="3rem"
                                    role={opponentRole}
                                />
                            </Box>
                            {!hidePlayerNames && <Typography sx={mobileBarStyles.barName}>{opponentName}</Typography>}
                        </>
                    ) : (
                        <>
                            <LoreCounter count={playerLore} isCompact />
                            <Box
                                sx={{
                                    ...mobileBarStyles.barAvatar,
                                    ...(hidePlayerNames
                                        ? {
                                              cursor: 'pointer',
                                              borderRadius: '50%',
                                              flexShrink: 0,
                                              border: 'none',
                                              background: 'transparent',
                                              padding: 0,
                                              color: 'inherit',
                                          }
                                        : {}),
                                }}
                                component={hidePlayerNames ? 'button' : 'div'}
                                type={hidePlayerNames ? 'button' : undefined}
                                onClick={
                                    hidePlayerNames
                                        ? (e: MouseEvent<HTMLElement>) => {
                                              e.stopPropagation();
                                              openNamePopover(e.currentTarget, playerName);
                                          }
                                        : undefined
                                }
                                aria-label={hidePlayerNames ? `Show ${playerName}` : undefined}
                            >
                                <PlayerAvatar
                                    avatar={playerAvatar}
                                    displayName={playerName}
                                    size="3rem"
                                    role={playerRole}
                                />
                            </Box>
                            {!hidePlayerNames && <Typography sx={mobileBarStyles.barName}>{playerName}</Typography>}
                        </>
                    )}
                </Box>
                <Box sx={mobileBarStyles.barRight}>
                    {isTopBar ? (
                        <>
                            {opponentTimer.remaining !== undefined && !opponentTimer.paused && (
                                <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.6)', marginBottom: 0 }}>{formatTime(opponentTimer.countdown)}</Typography>
                            )}
                            <UndoControls
                                undoEnabled={undoEnabled}
                                snapshotData={snapshotData}
                                winners={gameState?.winners ?? []}
                                sendGameMessage={sendGameMessage}
                                isSpectator={isSpectator}
                                playerId={connectedPlayer}
                                variant="icon"
                            />
                            {controlsButtons(false)}
                            <Box
                                sx={{
                                    ...mobileBarStyles.expandButton,
                                    '& .MuiSvgIcon-root': { fontSize: '1.5rem' },
                                    animation: chatShouldAnimate ? `${pulseChat} 3s infinite ease-in-out` : 'none',
                                }}
                                onClick={onToggle}
                                role="button"
                                aria-label="Apri sidebar"
                            >
                                <ChatBubbleOutline className="h-3.5 w-3.5" />
                            </Box>
                        </>
                    ) : (
                        <>
                            {playerTimer.remaining !== undefined && !playerTimer.paused && (
                                <Typography sx={{ ...playerTimerSx, fontSize: '0.9rem', marginRight: '0.75rem' }}>{formatTime(playerTimer.countdown)}</Typography>
                            )}
                            <Box sx={{ flexShrink: 1, minWidth: 0 }}>
                                <CardActionTrayNew isChatFocused={false} isMobile />
                            </Box>
                        </>
                    )}
                </Box>
            </Box>
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
            <Snackbar
                open={fullscreenSnackbarOpen}
                autoHideDuration={4000}
                onClose={() => setFullscreenSnackbarOpen(false)}
                message="Tap Share → Add to Home Screen for fullscreen"
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            />
        </>
    );
}
