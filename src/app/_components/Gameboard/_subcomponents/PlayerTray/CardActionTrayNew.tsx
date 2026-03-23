import React, { useCallback, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { PASS_REQUEST_EVENT } from '@/app/_components/Gameboard/gameBoardConstants';

const createStyles = (isPortrait: boolean) => ({
    actionContainer: {
        ...debugBorder('yellow'),
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        padding: '0.25rem',
        // padding: { xs: '0.25rem', md: '0.5rem' },
    },
    buttonsContainer: {
        ...debugBorder('purple'),
        display: 'flex',
        flexWrap: isPortrait ? 'wrap' : 'nowrap',
        flexDirection: isPortrait ? 'column' : 'row',
        gap: { xs: '0.5rem', md: '.75rem' },
        alignItems: isPortrait ? 'stretch' : 'center',
        justifyContent: 'flex-end',
        width: isPortrait ? 'auto' : '100%',
        maxWidth: '100%',
    }
});

interface IButtonsProps {
    command: string;
    arg: string;
    text: string;
    uuid: string;
    disabled?: boolean;
}

interface ICardActionTrayProps {
    isChatFocused: boolean;
}

const CardActionTrayNew: React.FC<ICardActionTrayProps> = ({ isChatFocused }) => {
    const { isPortrait } = useScreenOrientation();
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const playerState = gameState.players[connectedPlayer];

    const styles = createStyles(isPortrait);

    const showTrayButtons = useCallback(() => {
        if (playerState.promptState.promptType === 'actionWindow' ||
            playerState.promptState.promptType === 'ink' ||
            playerState.promptState.promptType === 'distributeAmongTargets' ||
            !!playerState.promptState.selectCardMode === true) {
            return true;
        }
        return false;
    }, [playerState.promptState]);

    /** Pass button is rendered in GameSidebar; dispatch event so sidebar can open its confirmation dialog */
    const dispatchPassRequest = useCallback((button: IButtonsProps) => {
        window.dispatchEvent(new CustomEvent(PASS_REQUEST_EVENT, { detail: button }));
    }, []);

    // Handle keyboard events for pass button
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Ignore shortcuts when user is typing in any text field / textarea / contenteditable
            const target = event.target as HTMLElement | null;
            if (target) {
                const tagName = target.tagName.toLowerCase();
                const isTextInput =
                    tagName === 'input' ||
                    tagName === 'textarea' ||
                    target.isContentEditable;

                if (isTextInput) {
                    return;
                }
            }

            if (isChatFocused) {
                return;
            }

            if (event.code === 'Space' && showTrayButtons()) {
                const passButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'pass'
                );

                if (passButton && !passButton.disabled) {
                    event.preventDefault();
                    dispatchPassRequest(passButton);
                }
            }

            if (event.code === 'Space' && showTrayButtons()) {
                const passAbilityButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'passAbility'
                );

                if (passAbilityButton && !passAbilityButton.disabled) {
                    event.preventDefault();
                    sendGameMessage([passAbilityButton.command, passAbilityButton.arg, passAbilityButton.uuid]);
                }
            }

            if (event.code === 'Enter' && showTrayButtons()) {
                const doneButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'done'
                );

                if (doneButton && !doneButton.disabled) {
                    event.preventDefault();
                    sendGameMessage([doneButton.command, doneButton.arg, doneButton.uuid]);
                }
            }
            if (event.code === 'Escape' && showTrayButtons()) {
                const cancelButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'cancel'
                );

                if (cancelButton && !cancelButton.disabled) {
                    event.preventDefault();
                    sendGameMessage([cancelButton.command, cancelButton.arg, cancelButton.uuid]);
                }
            }
            if (event.shiftKey && (event.code === 'ShiftLeft' || event.code === 'ShiftRight') && showTrayButtons()) {
                const questAllButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'questAll'
                );

                if (questAllButton && !questAllButton.disabled) {
                    event.preventDefault();
                    sendGameMessage([questAllButton.command, questAllButton.arg, questAllButton.uuid]);
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [playerState.promptState, sendGameMessage, showTrayButtons, isChatFocused, dispatchPassRequest]);

    return (
        <>
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                gap={2}
                sx={styles.actionContainer}
            >

                <Box sx={styles.buttonsContainer}>
                    {showTrayButtons() &&
                        playerState.promptState.buttons
                        .filter((button: IButtonsProps) => !(button.arg === 'questAll' && button.disabled))
                        .map((button: IButtonsProps) => (
                            <PromptButton
                                key={button.arg}
                                button={button}
                                sendGameMessage={sendGameMessage}
                                disabled={button.disabled}
                            />
                        ))}
                </Box>
            </Box>
        </>
    );
};

interface IPromptButtonProps {
    button: IButtonsProps;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
}

const PromptButton: React.FC<IPromptButtonProps> = ({ button, sendGameMessage, disabled }) => {

    const getVariant = (): 'primary' | 'pass' | 'done' | 'cancel' | 'questAll' => {
        if (button.arg === 'pass' || button.arg === 'passAbility') return 'pass';
        if (button.arg === 'done') return 'done';
        if (button.arg === 'cancel') return 'cancel';
        if (button.arg === 'questAll') return 'questAll';
        return 'primary';
    };

    return (
        <AppButton
            variant={getVariant()}
            onClick={() => sendGameMessage([button.command, button.arg, button.uuid])}
            disabled={disabled}
            className="flex-1 min-w-[4.5rem]"
        >
            {button.text}
        </AppButton>
    );
};

export default CardActionTrayNew;
