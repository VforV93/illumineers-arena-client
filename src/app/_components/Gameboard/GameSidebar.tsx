'use client';

import { useState } from 'react';
import { Box, Typography, Button, IconButton } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { SettingsOutlined, Flag, BugReport, ChatBubbleOutline } from '@mui/icons-material';
import Chat from '@/app/_components/_sharedcomponents/Chat/Chat';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';
import { useRouter } from 'next/navigation';
import { Role } from '@/app/_utils/roleUtils';
import { v4 as uuidv4 } from 'uuid';
import LoreCounter from '@/app/_components/Gameboard/LoreCounter';

interface GameSidebarProps {
    open: boolean;
    setIsFocused?: (focused: boolean) => void;
    preferenceToggle?: () => void;
    /** Mobile: due barre (top=opponent, bottom=player) + overlay. open = overlay visibile */
    isMobile?: boolean;
    /** Mobile: quale barra renderizzare ('top' = opponent, 'bottom' = player). Overlay solo quando position='top' e open */
    mobileBarPosition?: 'top' | 'bottom';
    /** Toggle open/close (pulsante apri sidebar fullpage e overlay chiudi) */
    onToggle?: () => void;
    playerLore?: number;
    opponentLore?: number;
    /** Tablet: barra compatta (LoreCounter opponent/player + pulsante espandi). Quando true, si mostra la striscia e opzionalmente overlay con sidebar piena */
    isCompact?: boolean;
    /** Tablet: overlay sidebar aperta (controllato dal parent) */
    compactExpanded?: boolean;
    /** Tablet: toggle per aprire/chiudere overlay sidebar */
    onCompactToggle?: () => void;
    /** Se fornito, mostra pulsante chiudi in header (es. quando la sidebar è in overlay) */
    onRequestClose?: () => void;
}

const SIDEBAR_WIDTH_FULL = 256;
const SIDEBAR_WIDTH_COMPACT = 50;

interface PlayerAvatarWithNameProps {
    name: string;
    avatar?: string;
    role?: Role;
    /** extended = avatar + nome sempre visibile; compact = pill con nome al hover/click */
    variant?: 'extended' | 'compact';
    /** quando true (es. dopo un click), il nome resta visibile anche in variant compact */
    expanded?: boolean;
    /** dimensione avatar in compact (es. '2.25rem' per sidebar stretta) */
    compactAvatarSize?: string;
    /** in compact: true = nome a sinistra dell'icona (icona fissa), false = nome a destra */
    nameOnLeft?: boolean;
}

function PlayerAvatarWithName({ name, avatar, role = Role.Common, variant = 'compact', expanded = false, compactAvatarSize = '3rem', nameOnLeft = false }: PlayerAvatarWithNameProps) {
    const isExtended = variant === 'extended' || expanded;
    const isCompact = variant === 'compact';
    const size = isCompact ? compactAvatarSize : '3rem';
    const leftLayout = isCompact && nameOnLeft;
    const avatarMargin = '0.2rem';
    const pillSize = isCompact ? '2.75rem' : '3.5rem';

    // nameOnLeft: icona fissa a destra (position absolute), nome si espande solo a sinistra
    if (leftLayout) {
        const containerSx = {
            position: 'relative' as const,
            display: 'flex',
            flexDirection: 'row' as const,
            alignItems: 'center',
            justifyContent: 'flex-end',
            overflow: 'visible',
            borderRadius: '50px',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            width: (isExtended ? 'auto' : pillSize) as string,
            minWidth: pillSize,
            height: pillSize,
            paddingLeft: isExtended ? '0.75rem' : 0,
            transition: 'width 0.3s ease-in-out, padding-left 0.3s ease-in-out',
            cursor: 'pointer',
            flexShrink: 0,
            marginLeft: 'auto',
            marginRight: `calc(50% - ${size}/2)`,
            '&:hover': {
                width: 'auto',
                minWidth: pillSize,
                paddingLeft: '0.75rem',
            },
            '&:hover .player-name-content': {
                maxWidth: '200px',
                opacity: 1,
            },
        };
        return (
            <Box sx={containerSx}>
                <Box
                    className="player-name-content"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        maxWidth: isExtended ? '200px' : '0',
                        opacity: isExtended ? 1 : 0,
                        transition: 'max-width 0.3s ease-in-out, opacity 0.3s ease-in-out',
                        marginRight: size,
                    }}
                >
                    <Typography sx={{ color: 'white', fontSize: '0.75rem', fontWeight: 'bold', paddingRight: '0.25rem' }}>
                        {name}
                    </Typography>
                </Box>
                <Box
                    sx={{
                        position: 'absolute',
                        right: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        flexShrink: 0,
                    }}
                >
                    <PlayerAvatar avatar={avatar} size={size} sx={{ width: size, height: size }} role={role} />
                </Box>
            </Box>
        );
    }

    const containerBase = {
        display: 'flex',
        flexDirection: 'row' as const,
        alignItems: 'center',
        overflow: 'hidden',
        // borderRadius: '50px',
        // backgroundColor: 'rgba(0, 0, 0, 0.4)',
        minWidth: pillSize,
        height: pillSize,
        transition: 'width 0.3s ease-in-out, padding-right 0.3s ease-in-out',
        cursor: 'pointer',
        flexShrink: 0,
    };

    const containerSx = isExtended
        ? { ...containerBase, width: 'auto', paddingRight: '0.75rem' }
        : {
            ...containerBase,
            width: pillSize,
            '&:hover': { width: 'auto', paddingRight: '0.75rem' },
            '&:hover .player-name-content': { maxWidth: '200px', opacity: 1 },
        };

    const styles = {
        avatar: {
            width: size,
            height: size,
            margin: avatarMargin,
            flexShrink: 0,
        },
        nameContainer: {
            display: 'flex',
            alignItems: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: isExtended ? '200px' : '0',
            opacity: isExtended ? 1 : 0,
            transition: 'max-width 0.3s ease-in-out, opacity 0.3s ease-in-out',
            marginLeft: '0',
            marginRight: '0',
        },
        name: {
            color: 'white',
            fontSize: isCompact ? '0.75rem' : '0.9rem',
            fontWeight: 'bold',
            paddingLeft: '0.5rem',
        },
    };

    return (
        <Box sx={containerSx}>
            <PlayerAvatar avatar={avatar} size={size} sx={styles.avatar} role={role} />
            <Box className="player-name-content" sx={styles.nameContainer}>
                <Typography sx={styles.name}>
                    {name}
                </Typography>
            </Box>
        </Box>
    );
}

const controlButtonSx = {
    color: '#9ca3af',
    '&:hover': {
        color: '#d1d5db',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
};

export default function GameSidebar({ open, setIsFocused, preferenceToggle, isMobile, mobileBarPosition = 'bottom', onToggle, playerLore = 0, opponentLore = 0, isCompact = false, compactExpanded = false, onCompactToggle, onRequestClose }: GameSidebarProps) {
    const [compact, setCompact] = useState(false);
    const [bugReportOpen, setBugReportOpen] = useState(false);
    /** in versione compatta: quale profilo mostra il nome (hover o click) */
    const [expandedCompactId, setExpandedCompactId] = useState<'opponent' | 'player' | null>(null);
    const { gameState, sendGameMessage, connectedPlayer, getOpponent, isSpectator } = useGame();
    const { openPopup } = usePopup();
    const router = useRouter();

    const handleExitButton = () => {
        if (isSpectator) {
            router.push('/');
        } else {
            openPopup('leaveGame', {
                uuid: uuidv4(),
                source: PopupSource.User,
            });
        }
    };

    const handleOpenBugReport = () => setBugReportOpen(true);
    const handleCloseBugReport = () => setBugReportOpen(false);
    const opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';
    const playerName = gameState?.players?.[connectedPlayer]?.name ?? gameState?.players?.[connectedPlayer]?.user?.username ?? 'You';
    const playerAvatar = gameState?.players?.[connectedPlayer]?.avatar;
    const playerRole = gameState?.players?.[connectedPlayer]?.role;
    const opponentName = gameState?.players?.[opponentPlayer]?.name ?? gameState?.players?.[opponentPlayer]?.user?.username ?? 'Opponent';
    const opponentAvatar = gameState?.players?.[opponentPlayer]?.avatar;
    const opponentRole = gameState?.players?.[opponentPlayer]?.role;
    const [chatMessage, setChatMessage] = useState('');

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
            backgroundColor: '#1a1a1a',
            transition: 'width 0.3s ease, min-width 0.3s ease',
            overflow: compact ? 'visible' : 'hidden',
            ...(compact && { position: 'relative', zIndex: 10 }),
        },
        sidebarHeader: {
            padding: compact ? '0.5rem' : '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
        },
        sidebarTitle: {
            fontSize: '1.25rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            '&:hover': {
                color: '#6366f1',
                transition: 'color 0.2s',
            },
        },
        sectionTitle: {
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.6)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.75rem',
        },
        playerCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            // borderRadius: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            transition: 'all 0.2s',
        },
        opponentCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            // borderRadius: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            transition: 'all 0.2s',
        },
        playerName: {
            flex: 1,
            fontWeight: 500,
            fontSize: '0.875rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        timer: {
            fontFamily: 'monospace',
            fontWeight: 'bold',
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
            // padding: '0 1rem 1rem 1rem',
        },
        sidebarFooter: {
            padding: '0.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
        },
        button: {
            width: '100%',
            textTransform: 'none',
            fontSize: '0.75rem',
        },
        controlsRow: {
            display: 'flex',
            flexDirection: 'row',
            gap: '8px',
            alignItems: 'center',
            padding: '0 1rem',
        },
        controlsColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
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
            <IconButton size="small" onClick={handleExitButton} sx={controlButtonSx} aria-label="Exit">
                <Flag fontSize="small" />
            </IconButton>
        </>
    );

    const fullPageOverlayHeaderSx = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' };
    const playersCardsContent = (
        <>
            <Box sx={styles.playerCard}>
                <PlayerAvatarWithName name={playerName} avatar={playerAvatar} role={playerRole as Role} variant="extended" />
                <Typography sx={{ ...styles.timer, marginLeft: 'auto' }}>0:44</Typography>
            </Box>
            <Box sx={styles.opponentCard}>
                <PlayerAvatarWithName name={opponentName} avatar={opponentAvatar} role={opponentRole as Role} variant="extended" />
                <Typography sx={{ ...styles.timer, color: 'rgba(255, 255, 255, 0.5)', marginLeft: 'auto' }}>1:30</Typography>
            </Box>
        </>
    );
    const playersSectionContent = (
        <Box sx={{ padding: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
            {playersCardsContent}
        </Box>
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
    const endTurnFooterContent = (
        <Box sx={styles.sidebarFooter}>
            <Button
                variant="contained"
                sx={{ ...styles.button, backgroundColor: '#6366f1', '&:hover': { backgroundColor: '#5558e3' } }}
            >
                End Turn →
            </Button>
        </Box>
    );

    const mobileBarStyles = {
        /** Barra unica (top o bottom): stessa altezza e stile */
        bar: {
            width: '100%',
            height: '3.5rem',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0 0.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
        },
        barTop: {
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            borderTop: 'none',
        },
        barBottom: {
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            borderBottom: 'none',
        },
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
            /* Dimensione icone in rem: segue il base font di html (theme, media query) */
            '& .MuiSvgIcon-root': { fontSize: '1.5rem' },
        },
        barAvatar: {
            flexShrink: 0,
        },
        barName: {
            color: 'white',
            fontWeight: 600,
            fontSize: '1.15rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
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
            '&:hover': {
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
                transform: 'scale(1.1)',
            },
        },
        fullPageOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
        },
        fullPagePanel: {
            width: '100%',
            height: '100%',
            backgroundColor: '#1a1a1a',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
        },
    };

    const renderFullPageOverlay = (onClose: () => void) => (
        <Box sx={mobileBarStyles.fullPageOverlay} onClick={onClose}>
            <Box sx={mobileBarStyles.fullPagePanel} onClick={(e) => e.stopPropagation()}>
                <Box sx={fullPageOverlayHeaderSx}>
                    <IconButton size="small" onClick={onClose} sx={{ color: 'rgba(255,255,255,0.7)' }} aria-label="Chiudi">
                        <ChevronLeftIcon />
                    </IconButton>
                    <Box sx={styles.controlsRow}>
                        {controlsButtons}
                    </Box>
                </Box>
                {playersSectionContent}
                {chatSectionContent}
                {endTurnFooterContent}
            </Box>
        </Box>
    );

    // Mobile: due barre (top = opponent, bottom = player) oppure overlay a schermo intero (solo da top)
    if (isMobile) {
        const isTopBar = mobileBarPosition === 'top';

        if (open && !isTopBar) {
            return null;
        }

        if (open && isTopBar) {
            return renderFullPageOverlay(onToggle!);
        }

        // !open: barra top (opponent) o bottom (player) con icona, lore e nome
        return (
            <Box sx={{ ...mobileBarStyles.bar, ...(isTopBar ? mobileBarStyles.barTop : mobileBarStyles.barBottom) }}>
                <Box sx={mobileBarStyles.barLeft}>
                    {isTopBar ? (
                        <>

                            <LoreCounter count={opponentLore} isCompact />
                            <Box sx={mobileBarStyles.barAvatar}>
                                <PlayerAvatar avatar={opponentAvatar} size="3rem" role={opponentRole as Role} />
                            </Box>
                            <Typography sx={mobileBarStyles.barName}>
                                {opponentName}
                            </Typography>
                        </>
                    ) : (
                        <>
                            <LoreCounter count={playerLore} isCompact />

                            <Box sx={mobileBarStyles.barAvatar}>
                                <PlayerAvatar avatar={playerAvatar} size="3rem" role={playerRole as Role} />
                            </Box>
                            <Typography sx={mobileBarStyles.barName}>
                                {playerName}
                            </Typography>
                        </>
                    )}
                </Box>
                {isTopBar && (
                    <Box sx={mobileBarStyles.barRight}>
                        {controlsButtons}
                        <Box sx={{ ...mobileBarStyles.expandButton, '& .MuiSvgIcon-root': { fontSize: '1.5rem' } }} onClick={onToggle} role="button" aria-label="Apri sidebar">
                            <ChevronLeftIcon />
                        </Box>
                    </Box>
                )}
            </Box>
        );
    }

    // Tablet: strip con solo LoreCounter; quando expanded = stesso overlay e contenuto della versione mobile
    if (isCompact && !isMobile) {
        if (compactExpanded) {
            return (
                <>
                    {renderFullPageOverlay(onCompactToggle!)}
                    <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
                </>
            );
        }

        // Stessa struttura della sidebar compact desktop, con in più i LoreCounter
        const tabletCompactSx = {
            width: `${SIDEBAR_WIDTH_COMPACT}px`,
            minWidth: `${SIDEBAR_WIDTH_COMPACT}px`,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
            overflow: 'visible' as const,
            position: 'relative' as const,
            zIndex: 10,
        };
        return (
            <Box sx={tabletCompactSx}>
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    overflow: 'visible',
                    width: '100%',
                }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '4px', overflow: 'visible', width: '100%' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <LoreCounter count={opponentLore} isCompact />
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
                        <LoreCounter count={playerLore} isCompact />
                    </Box>
                </Box>
                <Box sx={{
                    padding: '0.5rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'center',
                }}>
                    <IconButton
                        size="small"
                        onClick={onCompactToggle}
                        sx={{
                            color: 'rgba(255, 255, 255, 0.7)',
                            '&:hover': { color: '#6366f1' },
                        }}
                        aria-label="Apri sidebar"
                    >
                        <ChatBubbleOutline />
                    </IconButton>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={styles.sidebar}>
            {!compact && (
                <>
                    <Box sx={{ ...styles.sidebarHeader, justifyContent: 'space-between' }}>
                        <Box sx={styles.controlsRow}>
                            {controlsButtons}
                        </Box>
                        {onRequestClose ? (
                            <IconButton size="small" onClick={onRequestClose} sx={{ color: 'rgba(255, 255, 255, 0.7)', '&:hover': { color: '#6366f1' } }} aria-label="Chiudi">
                                <ChevronRightIcon />
                            </IconButton>
                        ) : (
                            <IconButton
                                size="small"
                                onClick={() => setCompact(!compact)}
                                sx={{
                                    color: 'rgba(255, 255, 255, 0.7)',
                                    ml: 'auto',
                                    '&:hover': { color: '#6366f1' },
                                }}
                                aria-label="Compact sidebar"
                            >
                                <ChevronRightIcon />
                            </IconButton>
                        )}
                    </Box>
                </>
            )}

            {/* Compact: avversario in alto (nome a sinistra su hover/click, icona fissa), sotto le 3 icone, poi player in basso */}
            {compact && (
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    overflow: 'visible',
                    width: '100%',
                }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '4px', overflow: 'visible', width: '100%' }}>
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
                        <Box sx={styles.controlsColumn}>
                            {controlsButtons}
                        </Box>
                    </Box>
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
                </Box>
            )}

            {/* Compact: pulsante per aprire la sidebar in basso */}
            {compact && (
                <Box sx={{
                    padding: '0.5rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'center',
                }}>
                    <IconButton
                        size="small"
                        onClick={() => setCompact(!compact)}
                        sx={{
                            color: 'rgba(255, 255, 255, 0.7)',
                            '&:hover': { color: '#6366f1' },
                        }}
                        aria-label="Expand sidebar"
                    >
                        <ChatBubbleOutline />
                    </IconButton>
                </Box>
            )}

            {!compact && (
                <>
                    <Box>{playersCardsContent}</Box>
                    {chatSectionContent}
                    {endTurnFooterContent}
                </>
            )}
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
        </Box>
    );
}
