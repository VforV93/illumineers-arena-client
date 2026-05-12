'use client';

import React from 'react';
import { Box, Button, Tooltip } from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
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
 * Renders the undo button set inside the Gameboard sidebar.
 *
 * State machine driven by snapshotData.quickSnapshotAvailable:
 * - FreeUndoAvailable       → enabled "Undo" button
 * - RequestUndoAvailable    → enabled "Request Undo" button
 * - WaitingForConfirmation  → disabled "Waiting…" button
 * - NoSnapshotAvailable     → hidden
 * - UndoRequestsBlocked     → hidden
 *
 * A secondary "Bookmark" button is always shown while undoEnabled and game active.
 *
 * Returns null when the game has ended or undo is disabled.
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

    const handleBookmark = () => {
        sendGameMessage(['takeManualSnapshot']);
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

    // If no undo button and no bookmark reason to show, hide the whole control.
    if (!undoButton) return null;

    return (
        <Box sx={containerSx}>
            {undoButton}
            <Tooltip title="Save a bookmark to return to later">
                <Button
                    size="small"
                    variant="text"
                    startIcon={<BookmarkAddIcon fontSize="small" />}
                    onClick={handleBookmark}
                    sx={bookmarkSx}
                    aria-label="Bookmark"
                >
                    Bookmark
                </Button>
            </Tooltip>
        </Box>
    );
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

const bookmarkSx = {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '0.7rem',
    textTransform: 'none' as const,
    '&:hover': {
        color: 'rgba(255, 255, 255, 0.8)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
};

export default UndoControls;
