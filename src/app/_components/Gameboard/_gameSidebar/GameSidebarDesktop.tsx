'use client';

import { useState } from 'react';
import { Box, Typography, IconButton, keyframes } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { SettingsOutlined, Flag, BugReport, ChatBubbleOutline, Fullscreen, FullscreenExit } from '@mui/icons-material';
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
    SIDEBAR_WIDTH_FULL,
    SIDEBAR_WIDTH_COMPACT,
    formatTime,
    PlayerAvatarWithName,
    controlButtonSx,
    useGameSidebarData,
    usePassConfirmation,
    GameSidebarFullOverlay,
} from './GameSidebarShared';
import { ClaimVictoryButton } from '@/app/_components/_sharedcomponents/ClaimVictory/ClaimVictoryButton';
import { useFullscreen } from '@/app/_hooks/useFullscreen';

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
        playerState,
        canClaimVictory,
        isClaimVictoryTarget,
        claimVictoryDeadline,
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

    const sidebarWidth = open ? (compact ? SIDEBAR_WIDTH_COMPACT : SIDEBAR_WIDTH_FULL) : 0;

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
        chatSectionHeader: {
            padding: '1rem 1rem 0.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        chatSectionContent: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
        },
        sectionTitle: {
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.6)',
            textTransform: 'uppercase' as const,
            letterSpacing: '0.05em',
            marginBottom: '0.75rem',
        },
        controlsColumn: {
            display: 'flex',
            flexDirection: 'column' as const,
            gap: 2,
            padding: '0.5rem 0',
            alignItems: 'center',
        },
    };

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

    const handleClaimVictory = () => sendGameMessage(['claimVictory']);

    const playersCardsContent = (
        <>
            <Box sx={styles.playerCard}>
                <PlayerAvatarWithName name={playerName} avatar={playerAvatar} role={playerRole as Role} variant="extended" />
                <Box sx={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {playerTimeRemaining !== undefined && playerCountdown !== undefined && playerCountdown >= 0 && (
                        <Typography sx={playerTimerSx}>{formatTime(playerCountdown)}</Typography>
                    )}
                    {isClaimVictoryTarget && (
                        <ClaimVictoryButton deadline={claimVictoryDeadline} onClaim={handleClaimVictory} asTarget />
                    )}
                </Box>
            </Box>
            <Box sx={styles.opponentCard}>
                <PlayerAvatarWithName name={opponentName} avatar={opponentAvatar} role={opponentRole as Role} variant="extended" />
                <Box sx={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                    {opponentTimeRemaining !== undefined && opponentCountdown !== undefined && opponentCountdown >= 0 && (
                        <Typography sx={{ ...styles.timer, color: 'rgba(255, 255, 255, 0.5)' }}>
                            {formatTime(opponentCountdown)}
                        </Typography>
                    )}
                    {canClaimVictory && (
                        <ClaimVictoryButton deadline={claimVictoryDeadline} onClaim={handleClaimVictory} />
                    )}
                </Box>
            </Box>
        </>
    );

    const chatSectionContent = (
        <Box sx={styles.chatSection}>
            <Box sx={styles.chatSectionHeader}>
                <Typography sx={styles.sectionTitle}>Chat</Typography>
            </Box>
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
                <Box sx={{ ...styles.sidebarHeader, justifyContent: 'space-between' }}>
                    <Box sx={styles.controlsRow}>{controlsButtons}</Box>
                    {onRequestClose ? (
                        <IconButton size="small" onClick={onRequestClose} sx={{ color: 'rgba(255, 255, 255, 0.7)', '&:hover': { color: '#6366f1' } }} aria-label="Chiudi">
                            <ChevronRightIcon />
                        </IconButton>
                    ) : (
                        <IconButton
                            size="small"
                            onClick={() => setCompact(!compact)}
                            sx={{ color: 'rgba(255, 255, 255, 0.7)', ml: 'auto', '&:hover': { color: '#6366f1' } }}
                            aria-label="Compact sidebar"
                        >
                            <ChevronRightIcon />
                        </IconButton>
                    )}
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
                                {opponentTimeRemaining !== undefined && opponentCountdown !== undefined && opponentCountdown >= 0 && (
                                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold', fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: 0 }}>{formatTime(opponentCountdown)}</Typography>
                                )}
                                {canClaimVictory && (
                                    <ClaimVictoryButton deadline={claimVictoryDeadline} onClaim={handleClaimVictory} compact />
                                )}
                                <Box
                                    onClick={() => setExpandedCompactId((id) => (id === 'opponent' ? null : 'opponent'))}
                                    sx={{ display: 'flex', justifyContent: 'flex-end', overflow: 'visible', width: '100%' }}
                                >
                                    <PlayerAvatarWithName
                                        name={opponentName}
                                        avatar={opponentAvatar}
                                        role={opponentRole as Role}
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
                                    role={playerRole as Role}
                                    variant="compact"
                                    expanded={expandedCompactId === 'player'}
                                    compactAvatarSize="2.5rem"
                                    nameOnLeft
                                />
                            </Box>
                            {playerTimeRemaining !== undefined && playerCountdown !== undefined && playerCountdown >= 0 && (
                                <Typography sx={{ ...playerTimerSx, fontSize: '0.75rem', textAlign: 'center', marginLeft: 0 }}>{formatTime(playerCountdown)}</Typography>
                            )}
                            {isClaimVictoryTarget && (
                                <ClaimVictoryButton deadline={claimVictoryDeadline} onClaim={handleClaimVictory} asTarget />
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
