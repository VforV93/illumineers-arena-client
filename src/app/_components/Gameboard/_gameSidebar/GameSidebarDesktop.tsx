'use client';

import { useState } from 'react';
import { Box, Typography, IconButton, keyframes } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { SettingsOutlined, Flag, BugReport, ExitToApp, ChatBubbleOutline, Fullscreen, FullscreenExit, Visibility } from '@mui/icons-material';
import { useOpponentChatNotification } from '@/app/_hooks/useOpponentChatNotification';

const pulseChat = keyframes`
  0%   { background: transparent; color: rgba(255,255,255,0.7); }
  50%  { background: rgba(189,198,17,0.6); box-shadow: 0 0 16px rgba(172,220,0,0.7); color: white; }
  100% { background: transparent; color: rgba(255,255,255,0.7); }
`;
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useRouter } from 'next/navigation';
import { Role } from '@/app/_utils/roleUtils';
import { v4 as uuidv4 } from 'uuid';
import LoreCounter from '@/app/_components/Gameboard/LoreCounter';
import {
    PlayerAvatarWithName,
    controlButtonSx,
    useGameSidebarData,
    usePassConfirmation,
    GameSidebarFullOverlay,
    useSidebarWidthFull,
    useSidebarWidthCompact,
} from './GameSidebarShared';
import { useFullscreen } from '@/app/_hooks/useFullscreen';
import { formatTime } from '../../_sharedcomponents/PlayerTimer/PlayerTimerBadge';

export interface GameSidebarDesktopProps {
    open: boolean;
    setIsFocused?: (focused: boolean) => void;
    preferenceToggle?: () => void;
    onRequestClose?: () => void;
    playerLore?: number;
    opponentLore?: number;
    /** When true, sidebar starts in compact (narrow) mode. Used when rendering as tablet compact variant. */
    initialCompact?: boolean;
}

export default function GameSidebarDesktop({
    open,
    setIsFocused,
    preferenceToggle,
    onRequestClose,
    playerLore = 0,
    opponentLore = 0,
    initialCompact = false,
}: GameSidebarDesktopProps) {
    const [compact, setCompact] = useState(initialCompact);
    const [overlayOpen, setOverlayOpen] = useState(false);
    const { shouldAnimate: chatShouldAnimate } = useOpponentChatNotification(!compact);
    const [expandedCompactId, setExpandedCompactId] = useState<'opponent' | 'player' | null>(null);
    const [bugReportOpen, setBugReportOpen] = useState(false);
    const [chatMessage, setChatMessage] = useState('');

    const { sendGameMessage, isSpectator } = useGame();
    const { isFullscreen, toggleFullscreen } = useFullscreen();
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
        isPlayerTurn,
    } = useGameSidebarData();
    const { passConfirmDialog } = usePassConfirmation(sendGameMessage);

    const { openPopup } = usePopup();
    const router = useRouter();

    const handleExitButton = () => {
        if (isSpectator) {
            router.push('/');
        } else {
            openPopup('leaveGame', { uuid: uuidv4(), source: PopupSource.User });
        }
    };
    const handleOpenBugReport = () => setBugReportOpen(true);
    const handleCloseBugReport = () => setBugReportOpen(false);
    const handleGameChat = () => {
        const trimmed = chatMessage.trim();
        if (!trimmed) return;
        sendGameMessage(['chat', trimmed]);
        setChatMessage('');
    };

    const sidebarWidthFull = useSidebarWidthFull();
    const sidebarWidthCompact = useSidebarWidthCompact();
    const sidebarWidth = open ? (compact ? sidebarWidthCompact : sidebarWidthFull) : 0;

    const styles = {
        sidebar: {
            width: `${sidebarWidth}px`,
            minWidth: `${sidebarWidth}px`,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            transition: 'width 0.3s ease, min-width 0.3s ease',
            overflow: compact ? ('visible' as const) : ('hidden' as const),
            ...(compact && { position: 'relative' as const, zIndex: 10 }),
        },
        sidebarHeader: {
            padding: compact ? '0.5rem' : '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
        },
        controlsRow: {
            display: 'flex',
            flexDirection: 'row' as const,
            gap: '8px',
            alignItems: 'center',
            padding: '0 1rem',
        },
        playerCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            transition: 'all 0.2s',
        },
        opponentCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            transition: 'all 0.2s',
        },
        timer: {
            fontFamily: 'monospace',
            fontWeight: 'bold',
            fontSize: '0.875rem',
            color: '#10b981',
        },
        chatSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
        },
        chatSectionContent: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
        },
        controlsColumn: {
            display: 'flex',
            flexDirection: 'column' as const,
            gap: 2,
            padding: '0.5rem 0',
            alignItems: 'center',
        },
    };

    const spectatorCount = gameState?.spectators?.length ?? 0;

    const controlsButtons = (
        <>
            {!isSpectator && (
                <IconButton size="small" onClick={handleOpenBugReport} sx={controlButtonSx} aria-label="Bug report">
                    <BugReport fontSize="small" />
                </IconButton>
            )}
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
                {isSpectator ? <ExitToApp fontSize="small" /> : <Flag fontSize="small" />}
            </IconButton>
            {spectatorCount > 0 && (
                <Box
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '2px',
                        color: 'rgba(255,255,255,0.55)',
                        fontSize: '0.65rem',
                        fontWeight: 600,
                        px: 0.5,
                        lineHeight: 1,
                    }}
                    title={`${spectatorCount} spectator${spectatorCount !== 1 ? 's' : ''} watching`}
                >
                    <Visibility sx={{ fontSize: '1rem' }} />
                    <span>{spectatorCount}</span>
                </Box>
            )}
        </>
    );

    const playersCardsContent = (
        <>
            <Box sx={styles.playerCard}>
                <PlayerAvatarWithName name={playerName} avatar={playerAvatar} role={playerRole} variant="extended" />
                <Box sx={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {isPlayerTurn && playerTimeRemaining !== undefined && (
                        <Typography sx={playerTimerSx}>{formatTime(playerCountdown)}</Typography>
                    )}
                </Box>
            </Box>
            <Box sx={styles.opponentCard}>
                <PlayerAvatarWithName name={opponentName} avatar={opponentAvatar} role={opponentRole} variant="extended" />
                <Box sx={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {!isPlayerTurn && opponentTimeRemaining !== undefined && (
                        <Typography sx={{ ...styles.timer, color: 'rgba(255, 255, 255, 0.5)' }}>
                            {formatTime(opponentCountdown)}
                        </Typography>
                    )}
                </Box>
            </Box>
        </>
    );

    const chatSectionContent = (
        <Box sx={styles.chatSection}>
            <Box sx={styles.chatSectionContent}>
                <Chat
                    chatHistory={gameState?.messages ?? []}
                    chatMessage={chatMessage}
                    setChatMessage={setChatMessage}
                    handleChatSubmit={handleGameChat}
                    setIsFocused={setIsFocused}
                />
            </Box>
        </Box>
    );

    return (
        <>
            {initialCompact && overlayOpen && (
                <GameSidebarFullOverlay onClose={() => setOverlayOpen(false)} controlsButtons={controlsButtons}>
                    <Box sx={{ padding: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>{playersCardsContent}</Box>
                    {chatSectionContent}
                </GameSidebarFullOverlay>
            )}
            <Box sx={styles.sidebar}>
            {!compact && (
                <Box sx={styles.sidebarHeader}>
                    <Box sx={styles.controlsRow}>
                        {controlsButtons}
                        {onRequestClose ? (
                            <IconButton size="small" onClick={onRequestClose} sx={controlButtonSx} aria-label="Chiudi">
                                <ChevronRightIcon />
                            </IconButton>
                        ) : (
                            <IconButton
                                size="small"
                                onClick={() => setCompact(!compact)}
                                sx={controlButtonSx}
                                aria-label="Compact sidebar"
                            >
                                <ChevronRightIcon />
                            </IconButton>
                        )}
                    </Box>
                </Box>
            )}

            {compact && (
                <>
                    <Box
                        sx={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.5rem 0',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                            overflow: 'visible',
                            width: '100%',
                            gap: '0.5rem',
                        }}
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '4px', overflow: 'visible', width: '100%' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                {initialCompact && <LoreCounter count={opponentLore} isCompact isOpponent />}
                                {!isPlayerTurn && opponentTimeRemaining !== undefined && (
                                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: 0 }}>{formatTime(opponentCountdown)}</Typography>
                                )}
                                <Box
                                    onClick={() => setExpandedCompactId((id) => (id === 'opponent' ? null : 'opponent'))}
                                    sx={{ display: 'flex', justifyContent: 'flex-end', overflow: 'visible', width: '100%' }}
                                >
                                    <PlayerAvatarWithName
                                        name={opponentName}
                                        avatar={opponentAvatar}
                                        role={opponentRole}
                                        variant="compact"
                                        expanded={expandedCompactId === 'opponent'}
                                        compactAvatarSize="2.5rem"
                                        nameOnLeft
                                    />
                                </Box>
                            </Box>
                            <Box sx={styles.controlsColumn}>
                                {controlsButtons}
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <Box
                                onClick={() => setExpandedCompactId((id) => (id === 'player' ? null : 'player'))}
                                sx={{ display: 'flex', justifyContent: 'flex-end', overflow: 'visible', width: '100%' }}
                            >
                                <PlayerAvatarWithName
                                    name={playerName}
                                    avatar={playerAvatar}
                                    role={playerRole}
                                    variant="compact"
                                    expanded={expandedCompactId === 'player'}
                                    compactAvatarSize="2.5rem"
                                    nameOnLeft
                                />
                            </Box>
                            {isPlayerTurn && playerTimeRemaining !== undefined && (
                                <Typography sx={{ ...playerTimerSx, fontSize: '0.75rem', textAlign: 'center', marginLeft: 0 }}>{formatTime(playerCountdown)}</Typography>
                            )}
                            {initialCompact && <LoreCounter count={playerLore} isCompact />}
                        </Box>
                    </Box>
                    <Box
                        sx={{
                            padding: '0.5rem',
                            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                        }}
                    >
                        <IconButton
                            size="small"
                            onClick={() => (initialCompact ? setOverlayOpen(true) : setCompact(!compact))}
                            sx={{
                                color: 'rgba(255, 255, 255, 0.7)',
                                borderRadius: '0.5rem',
                                animation: chatShouldAnimate ? `${pulseChat} 3s infinite ease-in-out` : 'none',
                                '&:hover': { color: '#6366f1' },
                            }}
                            aria-label={initialCompact ? 'Open chat' : 'Expand sidebar'}
                        >
                            <ChatBubbleOutline />
                        </IconButton>
                    </Box>
                </>
            )}

            {!compact && (
                <>
                    <Box>{playersCardsContent}</Box>
                    {chatSectionContent}
                </>
            )}
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
            {passConfirmDialog}
        </Box>
        </>
    );
}
