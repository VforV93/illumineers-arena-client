'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { keyframes } from '@mui/system';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { useGame } from '@/app/_contexts/Game.context';
import { usePlayerTimer } from '@/app/_hooks/usePlayerTimer';
import { Role } from '@/app/_utils/roleUtils';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { PASS_REQUEST_EVENT } from '@/app/_components/Gameboard/gameBoardConstants';

export const SIDEBAR_WIDTH_FULL = 256;
export const SIDEBAR_WIDTH_COMPACT = 50;

export const pulseYellowTimer = keyframes`
  0% { background: rgba(0, 0, 0, 0.3); }
  50% { background: rgba(251, 211, 13, 0.6); box-shadow: 0 0 16px rgba(220, 185, 0, 0.7); }
  100% { background: rgba(0, 0, 0, 0.3); }
`;
export const pulseRedTimer = keyframes`
  0% { background: rgba(0, 0, 0, 0.3); }
  50% { background: rgba(255, 0, 0, 0.6); box-shadow: 0 0 16px rgba(255, 0, 0, 0.7); }
  100% { background: rgba(0, 0, 0, 0.3); }
`;
export const pulseTextWarning = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.75; }
`;
export const pulseTextDanger = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.75; }
`;

export function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export interface IPassButtonProps {
    command: string;
    arg: string;
    text: string;
    uuid: string;
    disabled?: boolean;
}

export interface PlayerAvatarWithNameProps {
    name: string;
    avatar?: string;
    role?: Role;
    variant?: 'extended' | 'compact';
    expanded?: boolean;
    compactAvatarSize?: string;
    nameOnLeft?: boolean;
}

export function PlayerAvatarWithName({
    name,
    avatar,
    role = Role.Common,
    variant = 'compact',
    expanded = false,
    compactAvatarSize = '3rem',
    nameOnLeft = false,
}: PlayerAvatarWithNameProps) {
    const isExtended = variant === 'extended' || expanded;
    const isCompact = variant === 'compact';
    const size = isCompact ? compactAvatarSize : '3rem';
    const leftLayout = isCompact && nameOnLeft;
    const avatarMargin = '0.2rem';
    const pillSize = isCompact ? '2.75rem' : '3.5rem';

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
                <Box sx={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', flexShrink: 0 }}>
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
        avatar: { width: size, height: size, margin: avatarMargin, flexShrink: 0 },
        nameContainer: {
            display: 'flex',
            alignItems: 'center',
            whiteSpace: 'nowrap' as const,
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
                <Typography sx={styles.name}>{name}</Typography>
            </Box>
        </Box>
    );
}

export const controlButtonSx = {
    color: '#9ca3af',
    '&:hover': { color: '#d1d5db', backgroundColor: 'rgba(255, 255, 255, 0.1)' },
};

export function useShowPassButton(
    playerState:
        | { promptState?: { promptType?: string; selectCardMode?: boolean; buttons?: IPassButtonProps[] } }
        | undefined
) {
    if (!playerState?.promptState?.buttons)
        return { show: false, passButton: null as IPassButtonProps | null };
    const showTray =
        playerState.promptState.promptType === 'actionWindow' ||
        playerState.promptState.promptType === 'ink' ||
        playerState.promptState.promptType === 'distributeAmongTargets' ||
        !!playerState.promptState.selectCardMode;
    const passButton = playerState.promptState.buttons.find((b: IPassButtonProps) => b.arg === 'pass') ?? null;
    return { show: showTray && !!passButton, passButton };
}

export function useGameSidebarData() {
    const { gameState, connectedPlayer, getOpponent } = useGame();
    const playerState = gameState?.players?.[connectedPlayer];
    const opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';

    const isPlayerTurn = gameState.players[connectedPlayer].isActionPhaseActivePlayer;

    const playerTimeRemaining = playerState?.timeRemaining;
    const opponentTimeRemaining = gameState?.players?.[opponentPlayer]?.timeRemaining;

    const { countdown: playerCountdown, isWarning: timerWarning, isDanger: timerDanger } = usePlayerTimer(
        playerTimeRemaining,
        playerState?.timeRemainingStatus
    );
    const { countdown: opponentCountdown } = usePlayerTimer(opponentTimeRemaining);

    const playerTimerSx = useMemo(
        () => ({
            fontFamily: 'monospace',
            fontWeight: 'bold',
            fontSize: '0.875rem',
            color: timerWarning ? 'rgba(220, 185, 0, 1)' : timerDanger ? 'rgba(255, 0, 0, 1)' : '#10b981',
            marginLeft: 'auto',
            marginBottom: 0,
            ...(timerWarning && { animation: `${pulseTextWarning} 1.5s ease-in-out infinite` }),
            ...(timerDanger && { animation: `${pulseTextDanger} 1.5s ease-in-out infinite` }),
        }),
        [timerWarning, timerDanger]
    );

    const playerName =
        gameState?.players?.[connectedPlayer]?.name ??
        gameState?.players?.[connectedPlayer]?.user?.username ??
        'You';
    const playerAvatar = gameState?.players?.[connectedPlayer]?.avatar;
    const playerRole = gameState?.players?.[connectedPlayer]?.role;
    const opponentName =
        gameState?.players?.[opponentPlayer]?.name ??
        gameState?.players?.[opponentPlayer]?.user?.username ??
        'Opponent';
    const opponentAvatar = gameState?.players?.[opponentPlayer]?.avatar;
    const opponentRole = gameState?.players?.[opponentPlayer]?.role;

    // Claim Victory state from backend
    const claimVictoryAvailable: boolean = gameState?.claimVictoryAvailable ?? false;
    const claimVictoryTargetPlayerId: string | null = gameState?.claimVictoryTargetPlayerId ?? null;
    const claimVictoryDeadline: number | null = gameState?.claimVictoryDeadline ?? null;

    // True when the connected player is the one whose timer expired (they ARE the target)
    const isClaimVictoryTarget = claimVictoryAvailable && claimVictoryTargetPlayerId === connectedPlayer;
    // True when the connected player can click "Claim Victory"
    const canClaimVictory = claimVictoryAvailable && claimVictoryTargetPlayerId !== connectedPlayer;

    return {
        playerState,
        opponentPlayer,
        playerName,
        playerAvatar,
        playerRole,
        opponentName,
        opponentAvatar,
        opponentRole,
        playerTimeRemaining,
        opponentTimeRemaining,
        playerCountdown: playerCountdown ?? 0,
        opponentCountdown,
        playerTimerSx,
        gameState,
        claimVictoryAvailable,
        claimVictoryTargetPlayerId,
        claimVictoryDeadline,
        isClaimVictoryTarget,
        canClaimVictory,
        isPlayerTurn
    };
}

export function usePassConfirmation(sendGameMessage: (msg: unknown[]) => void) {
    const [passConfirmationOpen, setPassConfirmationOpen] = useState(false);
    const [pendingPassButton, setPendingPassButton] = useState<IPassButtonProps | null>(null);

    const openPassConfirmation = useCallback((button: IPassButtonProps) => {
        if (button.disabled) return;
        setPendingPassButton(button);
        setPassConfirmationOpen(true);
    }, []);

    const passImmediately = useCallback(
        (button: IPassButtonProps) => {
            if (button.disabled) return;
            sendGameMessage([button.command, button.arg, button.uuid]);
        },
        [sendGameMessage]
    );

    const confirmPass = useCallback(() => {
        if (pendingPassButton) {
            sendGameMessage([pendingPassButton.command, pendingPassButton.arg, pendingPassButton.uuid]);
            setPassConfirmationOpen(false);
            setPendingPassButton(null);
        }
    }, [pendingPassButton, sendGameMessage]);

    const cancelPass = useCallback(() => {
        setPassConfirmationOpen(false);
        setPendingPassButton(null);
    }, []);

    useEffect(() => {
        const onRequestPass = (e: CustomEvent<IPassButtonProps>) => openPassConfirmation(e.detail);
        window.addEventListener(PASS_REQUEST_EVENT as string, onRequestPass as EventListener);
        return () => window.removeEventListener(PASS_REQUEST_EVENT as string, onRequestPass as EventListener);
    }, [openPassConfirmation]);

    useEffect(() => {
        if (!passConfirmationOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (target) {
                const tagName = target.tagName.toLowerCase();
                const isTextInput =
                    tagName === 'input' || tagName === 'textarea' || target.isContentEditable;
                if (isTextInput) return;
            }
            if (event.code === 'Escape') {
                event.preventDefault();
                cancelPass();
            } else if (event.code === 'Space' && pendingPassButton) {
                event.preventDefault();
                confirmPass();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [passConfirmationOpen, cancelPass, confirmPass, pendingPassButton]);

    const passConfirmDialog = (
        <AppDialog
            open={passConfirmationOpen}
            onOpenChange={(open) => {
                if (!open) cancelPass();
            }}
            title="Confirm Pass"
            description="Are you sure you want to pass?"
            className="sm:max-w-xl"
            footer={
                <div className="flex flex-wrap justify-center gap-2">
                    <AppButton variant="cancel" onClick={cancelPass} className="min-w-[120px]">
                        Cancel
                    </AppButton>
                    {pendingPassButton && (
                        <AppButton variant="pass" onClick={confirmPass} className="min-w-[120px]">
                            {pendingPassButton.text}
                        </AppButton>
                    )}
                </div>
            }
        >
            {null}
        </AppDialog>
    );

    return {
        openPassConfirmation,
        passImmediately,
        confirmPass,
        cancelPass,
        passConfirmationOpen,
        pendingPassButton,
        passConfirmDialog,
    };
}

export const fullPageOverlaySx = {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    display: 'flex',
    zIndex: 1999,
    flexDirection: 'column' as const,
};
export const fullPagePanelSx = {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    overflow: 'hidden' as const,
    display: 'flex',
    flexDirection: 'column' as const,
};
export const fullPageOverlayHeaderSx = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    p: 1,
    borderBottom: '1px solid rgba(255,255,255,0.1)',
};
export const controlsRowSx = {
    display: 'flex',
    flexDirection: 'row' as const,
    gap: '8px',
    alignItems: 'center',
    padding: '0 1rem',
};

export function GameSidebarFullOverlay({
    onClose,
    controlsButtons,
    children,
}: {
    onClose: () => void;
    controlsButtons: ReactNode;
    children: ReactNode;
}) {
    return (
        <Box sx={fullPageOverlaySx} onClick={onClose}>
            <Box sx={fullPagePanelSx} onClick={(e) => e.stopPropagation()}>
                <Box sx={fullPageOverlayHeaderSx}>
                    <IconButton size="small" onClick={onClose} sx={{ color: 'rgba(255,255,255,0.7)' }} aria-label="Chiudi">
                        <ChevronLeftIcon />
                    </IconButton>
                    <Box sx={controlsRowSx}>{controlsButtons}</Box>
                </Box>
                {children}
            </Box>
        </Box>
    );
}
