import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { keyframes } from '@mui/system';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';

const pulseYellowTimer = keyframes`
0% {
  background: rgba(0, 0, 0, 0.3);
}
50% {
  background: rgba(251, 211, 13, 0.6);
  box-shadow: 0 0 16px rgba(220, 185, 0, 0.7);
}
100% {
  background: rgba(0, 0, 0, 0.3);
}
`;

const pulseRedTimer = keyframes`
0% {
  background: rgba(0, 0, 0, 0.3);
}
50% {
  background: rgba(255, 0, 0, 0.6);
  box-shadow: 0 0 16px rgba(255, 0, 0, 0.7);
}
100% {
  background: rgba(0, 0, 0, 0.3);
}
`;


const getTimerStyles = (warning: boolean, danger: boolean) => ({
    timeRemaining: {
        textAlign: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.8rem',
        width: '5rem',
        color: 'white',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        padding: '0.25rem',
        borderRadius: '0.25rem',
        animation: warning ? `${pulseYellowTimer} 3s infinite ease-in-out` : danger ? `${pulseRedTimer} 3s infinite ease-in-out` : 'transparent',

    },
    timerBox: {
        display: !warning && !danger ? 'none' : 'flex',
        // backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    timer: {
        fontSize: '1.5rem',
        color: warning ? 'rgba(220, 185, 0, 1)' : danger ? 'rgba(255, 0, 0, 1)' : 'transparent',
    },
});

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
    danger: boolean;
    warning: boolean;
}

const CardActionTray: React.FC<ICardActionTrayProps> = ({ isChatFocused, danger, warning }) => {
    const { isPortrait } = useScreenOrientation();
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const playerState = gameState.players[connectedPlayer];


    const timeRemaining = useMemo(() => {
        return playerState.timeRemaining;
    }, [playerState]);

    const [countdown, setCountdown] = useState<number | undefined>(timeRemaining);
    const [passConfirmationOpen, setPassConfirmationOpen] = useState(false);
    const [pendingPassButton, setPendingPassButton] = useState<IButtonsProps | null>(null);


    const styles = createStyles(isPortrait);


    const timerStyles = useMemo(() => getTimerStyles(warning, danger), [danger, warning]);

    const showTrayButtons = useCallback(() => {
        if (playerState.promptState.promptType === 'actionWindow' ||
            playerState.promptState.promptType === 'ink' ||
            playerState.promptState.promptType === 'distributeAmongTargets' ||
            !!playerState.promptState.selectCardMode === true) {
            return true;
        }
        return false;
    }, [playerState.promptState]);

    const handlePassClick = useCallback((button: IButtonsProps) => {
        setPendingPassButton(button);
        setPassConfirmationOpen(true);
    }, []);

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
                    handlePassClick(passButton);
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
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [playerState.promptState, sendGameMessage, showTrayButtons, isChatFocused, handlePassClick]);

    // useEffect(() => {
    //     if (getConnectedPlayerPrompt()?.promptType !== 'resource') {
    //         setResourcePromptDoneButtonOverride(null);
    //     }
    // }, [gameState]);


    // Reset countdown when timeRemaining prop changes
    useEffect(() => {
        if (timeRemaining !== undefined) {
            setCountdown(timeRemaining);
        }
    }, [timeRemaining]);
    // Countdown timer
    useEffect(() => {
        if (countdown === undefined || countdown <= 0) {
            return;
        }

        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev === undefined || prev <= 0) {
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [countdown]);


    // Handle Escape key to close pass confirmation dialog and Space to confirm
    useEffect(() => {
        if (!passConfirmationOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            // Ignore confirmation shortcuts when typing in an input/textarea/contenteditable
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

            if (event.code === 'Escape') {
                event.preventDefault();
                cancelPass();
            } else if (event.code === 'Space' && pendingPassButton) {
                event.preventDefault();
                confirmPass();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [passConfirmationOpen, cancelPass, confirmPass, pendingPassButton]);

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
                        playerState.promptState.buttons.map((button: IButtonsProps) => (
                            <PromptButton
                                key={button.arg}
                                button={button}
                                sendGameMessage={sendGameMessage}
                                disabled={button.disabled}
                                onPassClick={handlePassClick}
                            />
                        ))}
                </Box>
                {timeRemaining !== undefined && countdown !== undefined && countdown >= 0 && (
                    <Box sx={timerStyles.timeRemaining}>
                        {formatTime(countdown)}
                    </Box>
                )}
            </Box>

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
                        <AppButton variant="secondary" onClick={cancelPass} className="min-w-[120px]">
                            Cancel (Esc)
                        </AppButton>
                        {pendingPassButton && (
                            <AppButton
                                variant="pass"
                                onClick={confirmPass}
                                className="min-w-[120px]"
                            >
                                {pendingPassButton.text} (␣)
                            </AppButton>
                        )}
                    </div>
                }
            >
                {null}
            </AppDialog>
        </>
    );
};


const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};
interface IPromptButtonProps {
    button: IButtonsProps;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
    onPassClick?: (button: IButtonsProps) => void;
}

const PromptButton: React.FC<IPromptButtonProps> = ({ button, sendGameMessage, disabled, onPassClick }) => {

    const getVariant = (): 'primary' | 'pass' | 'done' | 'cancel' => {
        if (button.arg === 'pass' || button.arg === 'passAbility') return 'pass';
        if (button.arg === 'done') return 'done';
        if (button.arg === 'cancel') return 'cancel';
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
            {(button.arg === 'pass' || button.arg === 'passAbility') && ' (␣)'}
            {button.arg === 'done' && ' (↵)'}
            {button.arg === 'cancel' && ' (esc)'}
        </AppButton>
    );
};

export default CardActionTray;
