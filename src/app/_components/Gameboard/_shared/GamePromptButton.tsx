'use client';

import React from 'react';
import { AppButton, type AppButtonVariant } from '@/app/_components/ui/AppButton/AppButton';
import type { IGamePromptButton } from '@/app/_components/Gameboard/_shared/gamePromptTypes';

export function getGamePromptButtonVariant(button: IGamePromptButton): AppButtonVariant {
    if (button.arg === 'pass' || button.arg === 'passAbility') return 'pass';
    if (button.arg === 'done') return 'done';
    if (button.arg === 'cancel') return 'cancel';
    if (button.arg === 'questAll') return 'questAll';
    return 'primary';
}

export interface GamePromptButtonProps {
    button: IGamePromptButton;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
    /** When the prompt is `pass` and this is set, clicking calls this instead of sending immediately. */
    onPassClick?: (button: IGamePromptButton) => void;
    /** When set, click always runs this (e.g. pass confirmation dialog confirm). */
    overrideClick?: () => void;
    className?: string;
    size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const GamePromptButton: React.FC<GamePromptButtonProps> = ({
    button,
    sendGameMessage,
    disabled,
    onPassClick,
    overrideClick,
    className,
    size,
}) => {
    const handleClick = () => {
        if (overrideClick) {
            overrideClick();
            return;
        }
        if (button.arg === 'pass' && onPassClick) {
            onPassClick(button);
            return;
        }
        sendGameMessage([button.command, button.arg, button.uuid]);
    };

    return (
        <AppButton
            variant={getGamePromptButtonVariant(button)}
            size={size}
            onClick={handleClick}
            disabled={disabled}
            className={className}
        >
            {button.text}
        </AppButton>
    );
};
