'use client';

import React from 'react';
import { Badge, Box, IconButton } from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { QuickUndoAvailableState, SnapshotType, type ISnapshotData } from '@/app/_constants/undoTypes';
import { controlButtonSx } from '@/app/_components/Gameboard/_gameSidebar/GameSidebarShared';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { BlackTooltip } from '@/app/_components/_sharedcomponents/Cards/BlackTooltip';

export interface UndoControlsProps {
    undoEnabled: boolean;
    snapshotData: ISnapshotData | null;
    winners: string[];
    sendGameMessage: (args: any[]) => void;
    isSpectator: boolean;
    playerId: string;
    /**
     * Visual variant:
     * - "full" (default): AppButton with label, used in the expanded desktop sidebar
     * - "icon": IconButton-only, used in the compact desktop sidebar and the mobile top bar
     */
    variant?: 'full' | 'icon';
}

type UndoIconVariant = 'undo' | 'undoWithBadge' | 'waiting';

interface IUndoButtonConfig {
    tooltip: string;
    label: string;
    ariaLabel: string;
    disabled?: boolean;
    iconVariant: UndoIconVariant;
}

/**
 * Renders the undo button inside the Gameboard sidebar.
 *
 * State machine driven by snapshotData.quickSnapshotAvailable:
 * - FreeUndoAvailable       → enabled "Undo" button
 * - RequestUndoAvailable    → enabled "Request Undo" button
 * - WaitingForConfirmation  → disabled "Waiting…" button
 * - NoSnapshotAvailable     → hidden
 * - UndoRequestsBlocked     → hidden
 *
 * Returns null when the game has ended, undo is disabled, or there's no snapshot to roll
 * back to. Mirrors the surface area of forceteki-client's ChatDrawer undo button.
 */
const UndoControls: React.FC<UndoControlsProps> = ({
    undoEnabled,
    snapshotData,
    winners,
    sendGameMessage,
    isSpectator,
    playerId,
    variant = 'full',
}) => {
    // Hard constraint: hide entirely after game ends.
    if (winners.length > 0) return null;
    if (!undoEnabled) return null;
    if (isSpectator) return null;

    const quickState = snapshotData?.quickSnapshotAvailable ?? QuickUndoAvailableState.NoSnapshotAvailable;
    const buttonConfig = getUndoButtonConfig(quickState);

    const handleUndo = () => {
        sendGameMessage(['rollbackToSnapshot', { type: SnapshotType.Quick, playerId }]);
    };

    const renderFullButton = () => {
        if (!buttonConfig) return null;

        const { tooltip, label, ariaLabel, disabled } = buttonConfig;

        return (
            <BlackTooltip title={tooltip} placement="top">
                <span className={fullButtonTooltipWrapperClassName}>
                    <AppButton
                        variant="secondary"
                        size="sm"
                        hideShortcut
                        disabled={disabled}
                        onClick={disabled ? undefined : handleUndo}
                        className={undoButtonClassName}
                        aria-label={ariaLabel}
                    >
                        <UndoIconContent variant={buttonConfig.iconVariant} />
                        {label}
                    </AppButton>
                </span>
            </BlackTooltip>
        );
    };

    const renderIconButton = () => {
        if (!buttonConfig) return null;

        const { tooltip, ariaLabel, disabled } = buttonConfig;

        return (
            <BlackTooltip title={tooltip} placement="top">
                <span className={iconButtonTooltipWrapperClassName}>
                    <IconButton
                        size="small"
                        disabled={disabled}
                        onClick={disabled ? undefined : handleUndo}
                        sx={controlButtonSx}
                        aria-label={ariaLabel}
                    >
                        <UndoIconContent variant={buttonConfig.iconVariant} />
                    </IconButton>
                </span>
            </BlackTooltip>
        );
    };

    if (variant === 'icon') {
        return renderIconButton();
    }

    const undoButton = renderFullButton();
    if (!undoButton) return null;

    return <Box sx={containerSx}>{undoButton}</Box>;
};

function UndoIconContent({ variant }: { variant: UndoIconVariant }) {
    switch (variant) {
        case 'undoWithBadge':
            return (
                <Badge
                    badgeContent="?"
                    color="warning"
                    overlap="circular"
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    sx={iconBadgeSx}
                >
                    <UndoIcon fontSize="small" />
                </Badge>
            );
        case 'waiting':
            return <HourglassEmptyIcon fontSize="small" />;
        case 'undo':
        default:
            return <UndoIcon fontSize="small" />;
    }
}

function getUndoButtonConfig(quickState: QuickUndoAvailableState): IUndoButtonConfig | null {
    switch (quickState) {
        case QuickUndoAvailableState.FreeUndoAvailable:
            return {
                tooltip: 'Undo your last action (only 1 free undo per match)',
                label: 'Undo',
                ariaLabel: 'Undo',
                iconVariant: 'undo',
            };
        case QuickUndoAvailableState.RequestUndoAvailable:
            return {
                tooltip: 'Request undo (opponent must confirm)',
                label: 'Request Undo',
                ariaLabel: 'Request Undo',
                iconVariant: 'undoWithBadge',
            };
        case QuickUndoAvailableState.WaitingForConfirmation:
            return {
                tooltip: 'Waiting for opponent to respond',
                label: 'Waiting…',
                ariaLabel: 'Waiting for opponent',
                disabled: true,
                iconVariant: 'waiting',
            };
        case QuickUndoAvailableState.NoSnapshotAvailable:
        case QuickUndoAvailableState.UndoRequestsBlocked:
        default:
            return null;
    }
}

const containerSx = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
    padding: '0.5rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
};

const iconBadgeSx = {
    '& .MuiBadge-badge': {
        fontSize: '0.55rem',
        height: '0.9rem',
        minWidth: '0.9rem',
        padding: '0 0.2rem',
        right: '0.1rem',
        top: '0.15rem',
        fontWeight: 700,
    },
};

const undoButtonClassName =
    'w-full normal-case text-white/85 border-white/30 bg-transparent hover:border-white/60 hover:bg-white/5';

/** Same wrapper for every full-button state (tooltip on disabled controls + consistent width). */
const fullButtonTooltipWrapperClassName = 'block w-full';

/** Same wrapper for every icon-button state (tooltip on disabled controls + consistent layout). */
const iconButtonTooltipWrapperClassName = 'inline-flex';

export default UndoControls;
