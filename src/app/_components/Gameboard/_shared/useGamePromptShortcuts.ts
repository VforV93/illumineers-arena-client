'use client';

import { useEffect } from 'react';
import type { IGamePromptButton } from '@/app/_components/Gameboard/_shared/gamePromptTypes';

function isTypingTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    const tagName = el.tagName.toLowerCase();
    return tagName === 'input' || tagName === 'textarea' || el.isContentEditable;
}

export interface UseGamePromptTrayShortcutsParams {
    enabled: boolean;
    isChatFocused: boolean;
    buttons: IGamePromptButton[];
    sendGameMessage: (args: [string, string, string]) => void;
    /** Space on `pass` (e.g. open confirmation or dispatch `PASS_REQUEST_EVENT`). */
    onPassKeydown: (button: IGamePromptButton) => void;
}

/**
 * Keyboard shortcuts for in-game prompt buttons (tray): Space pass / passAbility, Enter done, Esc cancel, Shift questAll.
 */
export function useGamePromptTrayShortcuts({
    enabled,
    isChatFocused,
    buttons,
    sendGameMessage,
    onPassKeydown,
}: UseGamePromptTrayShortcutsParams): void {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (isTypingTarget(event.target)) return;
            if (isChatFocused) return;
            if (!enabled) return;

            if (event.code === 'Space') {
                const passButton = buttons.find((b) => b.arg === 'pass' && !b.disabled);
                if (passButton) {
                    event.preventDefault();
                    onPassKeydown(passButton);
                    return;
                }
                const passAbilityButton = buttons.find((b) => b.arg === 'passAbility' && !b.disabled);
                if (passAbilityButton) {
                    event.preventDefault();
                    sendGameMessage([passAbilityButton.command, passAbilityButton.arg, passAbilityButton.uuid]);
                }
                return;
            }

            if (event.code === 'Enter') {
                const doneButton = buttons.find((b) => b.arg === 'done' && !b.disabled);
                if (doneButton) {
                    event.preventDefault();
                    sendGameMessage([doneButton.command, doneButton.arg, doneButton.uuid]);
                }
                return;
            }

            if (event.code === 'Escape') {
                const cancelButton = buttons.find((b) => b.arg === 'cancel' && !b.disabled);
                if (cancelButton) {
                    event.preventDefault();
                    sendGameMessage([cancelButton.command, cancelButton.arg, cancelButton.uuid]);
                }
                return;
            }

            if (event.shiftKey && (event.code === 'ShiftLeft' || event.code === 'ShiftRight')) {
                const questAllButton = buttons.find((b) => b.arg === 'questAll' && !b.disabled);
                if (questAllButton) {
                    event.preventDefault();
                    sendGameMessage([questAllButton.command, questAllButton.arg, questAllButton.uuid]);
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [enabled, isChatFocused, buttons, sendGameMessage, onPassKeydown]);
}

export interface UsePassConfirmDialogShortcutsParams {
    open: boolean;
    pendingPassButton: IGamePromptButton | null;
    cancelPass: () => void;
    confirmPass: () => void;
}

/** Escape cancel, Space confirm while pass confirmation dialog is open. */
export function usePassConfirmDialogShortcuts({
    open,
    pendingPassButton,
    cancelPass,
    confirmPass,
}: UsePassConfirmDialogShortcutsParams): void {
    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (isTypingTarget(event.target)) return;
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
    }, [open, cancelPass, confirmPass, pendingPassButton]);
}
