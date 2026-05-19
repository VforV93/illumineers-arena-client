'use client';

import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';

export interface IPromptButton {
    text: string;
    arg: string | number;
    uuid?: string;
    command?: string;
    disabled?: boolean;
}

export interface IPromptState {
    promptType?: string;
    promptUuid?: string;
    menuTitle?: string;
    buttons?: IPromptButton[];
}

export interface UndoConfirmationModalProps {
    promptState: IPromptState | null | undefined;
    sendGameMessage: (args: any[]) => void;
}

/**
 * Optional MUI overlay for an UndoConfirmation prompt (e.g. Storybook).
 *
 * In the live app, `Game.context` maps `UndoConfirmation` to the shared
 * `chooseModal` popup (`ChooseModalPopup.tsx`) and sends
 * `sendGameMessage([button.command, button.arg, button.uuid])`. This component
 * uses the same wire shape; if `command` / `uuid` are omitted on a button, it
 * falls back to `menuButton` and `promptUuid` so minimal fixtures still work.
 */
const UndoConfirmationModal: React.FC<UndoConfirmationModalProps> = ({
    promptState,
    sendGameMessage,
}) => {
    if (promptState?.promptType !== 'UndoConfirmation') return null;

    const { promptUuid, menuTitle, buttons = [] } = promptState;

    const handleButton = (button: IPromptButton) => {
        const command = button.command ?? 'menuButton';
        const buttonUuid = button.uuid ?? promptUuid;
        if (buttonUuid == null || buttonUuid === '') return;
        sendGameMessage([command, button.arg, buttonUuid]);
    };

    return (
        <Box sx={overlayContainerSx}>
            <Box sx={modalSx} role="dialog" aria-modal="true" aria-label="Undo confirmation">
                <Box sx={headerSx}>
                    <UndoIcon sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.25rem' }} />
                    <Typography sx={titleSx}>Undo Request</Typography>
                </Box>
                {menuTitle && (
                    <Typography sx={messageSx}>{menuTitle}</Typography>
                )}
                <Box sx={buttonRowSx}>
                    {buttons.map((button, index) => (
                        <Button
                            key={index}
                            size="small"
                            variant={index === 0 ? 'contained' : 'outlined'}
                            onClick={() => handleButton(button)}
                            sx={index === 0 ? allowButtonSx : denyButtonSx}
                        >
                            {button.text}
                        </Button>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

const overlayContainerSx = {
    position: 'absolute' as const,
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    pointerEvents: 'none' as const,
};

const modalSx = {
    pointerEvents: 'auto' as const,
    backgroundColor: 'rgba(20, 20, 30, 0.97)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '0.75rem',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.75rem',
    minWidth: '260px',
    maxWidth: '340px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
};

const headerSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
};

const titleSx = {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: 600,
    fontSize: '1rem',
};

const messageSx = {
    color: 'rgba(255,255,255,0.75)',
    fontSize: '0.85rem',
    lineHeight: 1.4,
};

const buttonRowSx = {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap' as const,
    justifyContent: 'flex-end',
};

const allowButtonSx = {
    backgroundColor: 'rgba(99,102,241,0.85)',
    color: '#fff',
    fontSize: '0.8rem',
    textTransform: 'none' as const,
    '&:hover': { backgroundColor: 'rgba(99,102,241,1)' },
};

const denyButtonSx = {
    borderColor: 'rgba(255,255,255,0.3)',
    color: 'rgba(255,255,255,0.8)',
    fontSize: '0.8rem',
    textTransform: 'none' as const,
    '&:hover': { borderColor: 'rgba(255,255,255,0.6)', backgroundColor: 'rgba(255,255,255,0.05)' },
};

export default UndoConfirmationModal;
