'use client';

import React from 'react';
import { Box, Button, Tooltip } from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import { QuickUndoAvailableState, SnapshotType, type ISnapshotData } from '@/app/_constants/undoTypes';

export interface UndoControlsProps {
    undoEnabled: boolean;
    snapshotData: ISnapshotData | null;
    winners: string[];
    sendGameMessage: (args: unknown[]) => void;
    isSpectator: boolean;
    playerId: string;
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
}) => {
    // Hard constraint: hide entirely after game ends.
    if (winners.length > 0) return null;
    if (!undoEnabled) return null;
    if (isSpectator) return null;

    const quickState = snapshotData?.quickSnapshotAvailable ?? QuickUndoAvailableState.NoSnapshotAvailable;

    const handleUndo = () => {
        sendGameMessage(['rollbackToSnapshot', { type: SnapshotType.Quick, playerId }]);
    };

    const renderUndoButton = () => {
        switch (quickState) {
            case QuickUndoAvailableState.FreeUndoAvailable:
                return (
                    <Tooltip title="Undo your last action">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<UndoIcon fontSize="small" />}
                            onClick={handleUndo}
                            sx={buttonSx}
                            aria-label="Undo"
                        >
                            Undo
                        </Button>
                    </Tooltip>
                );
            case QuickUndoAvailableState.RequestUndoAvailable:
                return (
                    <Tooltip title="Request undo (opponent must confirm)">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<UndoIcon fontSize="small" />}
                            onClick={handleUndo}
                            sx={buttonSx}
                            aria-label="Request Undo"
                        >
                            Request Undo
                        </Button>
                    </Tooltip>
                );
            case QuickUndoAvailableState.WaitingForConfirmation:
                return (
                    <Tooltip title="Waiting for opponent to respond">
                        <span>
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<UndoIcon fontSize="small" />}
                                disabled
                                sx={{ ...buttonSx, opacity: 0.5 }}
                                aria-label="Waiting for opponent"
                            >
                                Waiting…
                            </Button>
                        </span>
                    </Tooltip>
                );
            case QuickUndoAvailableState.NoSnapshotAvailable:
            case QuickUndoAvailableState.UndoRequestsBlocked:
            default:
                return null;
        }
    };

    const undoButton = renderUndoButton();
    if (!undoButton) return null;

    return <Box sx={containerSx}>{undoButton}</Box>;
};

const containerSx = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
    padding: '0.5rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
};

const buttonSx = {
    color: 'rgba(255, 255, 255, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    fontSize: '0.75rem',
    textTransform: 'none' as const,
    '&:hover': {
        borderColor: 'rgba(255, 255, 255, 0.6)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
};

export default UndoControls;
