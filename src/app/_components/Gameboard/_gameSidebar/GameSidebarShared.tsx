'use client';

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useBreakpointName } from '@/app/_components/Gameboard/_subcomponents/useBreakpointName';
import { Box, Typography, IconButton } from '@mui/material';
import { keyframes } from '@mui/system';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { useGame } from '@/app/_contexts/Game.context';
import { usePlayerTimer } from '@/app/_hooks/usePlayerTimer';
import { Role, parseRole } from '@/app/_utils/roleUtils';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { GamePromptButton } from '@/app/_components/Gameboard/_shared/GamePromptButton';
import {
    shouldShowGameTrayPromptButtons,
    type IGamePromptButton,
} from '@/app/_components/Gameboard/_shared/gamePromptTypes';
import { usePassConfirmDialogShortcuts } from '@/app/_components/Gameboard/_shared/useGamePromptShortcuts';
import { PASS_REQUEST_EVENT } from '@/app/_components/Gameboard/gameBoardConstants';
import { getPlayerTimerDisplayStyle } from '../../_sharedcomponents/PlayerTimer/PlayerTimerBadge';

export const SIDEBAR_WIDTH_FULL = 256;
export const SIDEBAR_WIDTH_COMPACT = 50;

export function useSidebarWidthFull() {
    const breakpoint = useBreakpointName();
    return breakpoint === 'xxxl' ? 400 :
           breakpoint === 'xxl'  ? 360 :
           breakpoint === 'xl'   ? 300 :
           SIDEBAR_WIDTH_FULL;
}

export function useSidebarWidthCompact() {
    const breakpoint = useBreakpointName();
    return breakpoint === 'xxxl' ? 80 :
           breakpoint === 'xxl'  ? 72 :
           breakpoint === 'xl'   ? 64 :
           SIDEBAR_WIDTH_COMPACT;
}

// export const pulseYellowTimer = keyframes`
//   0% { background: rgba(0, 0, 0, 0.3); }
//   50% { background: rgba(251, 211, 13, 0.6); box-shadow: 0 0 16px rgba(220, 185, 0, 0.7); }
//   100% { background: rgba(0, 0, 0, 0.3); }
// `;
// export const pulseRedTimer = keyframes`
//   0% { background: rgba(0, 0, 0, 0.3); }
//   50% { background: rgba(255, 0, 0, 0.6); box-shadow: 0 0 16px rgba(255, 0, 0, 0.7); }
//   100% { background: rgba(0, 0, 0, 0.3); }
// `;


/** Same shape as `IGamePromptButton` (server prompt button). */
export type IPassButtonProps = IGamePromptButton;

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
        /** Root none: expanded name can paint over the board; only the avatar receives hits (compact sidebar stacks above main). */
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
            pointerEvents: 'none' as const,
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
                        pointerEvents: 'none' as const,
                    }}
                >
                    <Typography sx={{ color: 'white', fontSize: '0.75rem', fontWeight: 'bold', paddingRight: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                        pointerEvents: 'auto' as const,
                    }}
                >
                    <PlayerAvatar
                        avatar={avatar}
                        displayName={name}
                        size={size}
                        sx={{ width: size, height: size }}
                        role={role}
                    />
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
        ? { ...containerBase, width: 'auto', paddingRight: '0.75rem', flexShrink: 1, minWidth: 0 }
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
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
    };
    return (
        <Box sx={containerSx}>
            <PlayerAvatar avatar={avatar} displayName={name} size={size} sx={styles.avatar} role={role} />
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
    const showTray = shouldShowGameTrayPromptButtons(playerState.promptState);
    const passButton = playerState.promptState.buttons.find((b: IPassButtonProps) => b.arg === 'pass') ?? null;
    return { show: showTray && !!passButton, passButton };
}

export function useGameSidebarData() {
    const { gameState, connectedPlayer, getOpponent } = useGame();
    const playerState = gameState?.players?.[connectedPlayer];
    const opponentPlayer = connectedPlayer ? getOpponent(connectedPlayer) : '';

    const playerTimeRemaining = playerState?.timeRemaining;
    const opponentTimeRemaining = gameState?.players?.[opponentPlayer]?.timeRemaining;
    const playerTimerPaused = playerState?.timeRemainingPaused;
    const opponentTimerPaused = gameState?.players?.[opponentPlayer]?.timeRemainingPaused;


    const { countdown: playerCountdown, isWarning: timerWarning, isDanger: timerDanger } = usePlayerTimer(
        playerTimeRemaining ?? 0,
        playerState?.timeRemainingStatus,
        playerTimerPaused
    );
    const { countdown: opponentCountdown } = usePlayerTimer(opponentTimeRemaining ?? 0, undefined, opponentTimerPaused);

    const playerTimerSx = useMemo(
        () => ({
            ...getPlayerTimerDisplayStyle(timerWarning, timerDanger),
            marginLeft: 'auto',
            marginBottom: 0,
        }),
        [timerWarning, timerDanger]
    );

    const playerName =
        gameState?.players?.[connectedPlayer]?.name ??
        gameState?.players?.[connectedPlayer]?.user?.username ??
        'You';
    const playerAvatar = gameState?.players?.[connectedPlayer]?.avatar;
    const playerRole = parseRole(gameState?.players?.[connectedPlayer]?.role);
    const opponentName =
        gameState?.players?.[opponentPlayer]?.name ??
        gameState?.players?.[opponentPlayer]?.user?.username ??
        'Opponent';
    const opponentAvatar = gameState?.players?.[opponentPlayer]?.avatar;
    const opponentRole = parseRole(gameState?.players?.[opponentPlayer]?.role);

    return {
        playerState,
        opponentPlayer,
        playerName,
        playerAvatar,
        playerRole,
        opponentName,
        opponentAvatar,
        opponentRole,
        playerTimer: {
            remaining: playerTimeRemaining,
            paused: playerTimerPaused,
            countdown: playerCountdown ?? 0,
        },
        opponentTimer: {
            remaining: opponentTimeRemaining,
            paused: opponentTimerPaused,
            countdown: opponentCountdown ?? 0,
        },
        playerTimerSx,
        gameState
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

    usePassConfirmDialogShortcuts({
        open: passConfirmationOpen,
        pendingPassButton,
        cancelPass,
        confirmPass,
    });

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
                        <GamePromptButton
                            button={pendingPassButton}
                            sendGameMessage={sendGameMessage}
                            overrideClick={confirmPass}
                            className="min-w-[120px]"
                        />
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
