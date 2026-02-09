import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, Typography, styled } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { keyframes } from '@mui/system';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';

// const pulseBorder = keyframes`
//   0% {
//     border-color: rgba(0, 140, 255, 0.4);
//     box-shadow: 0 0 4px rgba(0, 140, 255, 0.4);
//   }
//   50% {
//     border-color: rgba(0, 180, 255, 0.6);
//     box-shadow: 0 0 8px rgba(0, 180, 255, 0.6);
//   }
//   100% {
//     border-color: rgba(0, 140, 255, 0.4);
//     box-shadow: 0 0 4px rgba(0, 140, 255, 0.4);
//   }
// `;

const pulseYellowBorder = keyframes`
  0% {
    border-color: rgba(204, 172, 0, 0.4);
    box-shadow: 0 0 4px rgba(204, 172, 0, 0.4);
  }
  50% {
    border-color: rgba(220, 185, 0, 0.6);
    box-shadow: 0 0 8px rgba(220, 185, 0, 0.6);
  }
  100% {
    border-color: rgba(204, 172, 0, 0.4);
    box-shadow: 0 0 4px rgba(204, 172, 0, 0.4);
  }
`;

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

const pulseGreenBorder = keyframes`
  0% {
    border-color: rgba(0, 170, 70, 0.4);
    box-shadow: 0 0 4px rgba(0, 170, 70, 0.4);
  }
  50% {
    border-color: rgba(0, 200, 90, 0.6);
    box-shadow: 0 0 8px rgba(0, 200, 90, 0.6);
  }
  100% {
    border-color: rgba(0, 170, 70, 0.4);
    box-shadow: 0 0 4px rgba(0, 170, 70, 0.4);
  }
`;

const pulseRedBorder = keyframes`
  0% {
    border-color: rgba(230, 0, 60, 0.4);
    box-shadow: 0 0 4px rgba(230, 0, 60, 0.4);
  }
  50% {
    border-color: rgba(255, 0, 70, 0.6);
    box-shadow: 0 0 8px rgba(255, 0, 70, 0.6);
  }
  100% {
    border-color: rgba(230, 0, 60, 0.4);
    box-shadow: 0 0 4px rgba(230, 0, 60, 0.4);
  }
`;

const StyledDialog = styled(Dialog)(() => ({
    '& .MuiDialog-paper': {
        backgroundColor: '#1A2331', // Dark blue-black background
        color: 'white',
        borderRadius: '12px',
        border: '1px solid rgba(79, 171, 210, 0.3)', // Subtle blue border
        boxShadow: '0 0 15px rgba(79, 171, 210, 0.2)', // Blue glow effect
        overflow: 'hidden',
        maxWidth: '500px',
        width: '100%'
    },
    '& .MuiBackdrop-root': {
        backgroundColor: 'rgba(0, 0, 0, 0.7)' // Darker backdrop
    }
}));

const StyledDialogTitle = styled(DialogTitle)(() => ({
    fontSize: '1.5rem',
    fontWeight: 500,
    padding: '20px 24px',
    color: 'white'
}));

const StyledDialogContent = styled(DialogContent)(() => ({
    padding: '24px',
    color: 'rgba(255, 255, 255, 0.9)'
}));

const StyledDialogActions = styled(DialogActions)(() => ({
    padding: '16px 24px',
    justifyContent: 'center'
}));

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
    },
    promptButton: {
        borderRadius: '0.5rem',
        // height: { xs: '2rem', sm: '2rem', md: '3rem' },
        // minWidth: { xs: '2rem', md: '2.5rem' },
        // maxWidth: { xs: '5rem', sm: '7rem', md: '9rem' },
        flex: '1 1 auto',

        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid transparent',
        background: `linear-gradient(rgb(29, 29, 29),rgb(29, 29, 29)) padding-box, 
        linear-gradient(to top, #404040, #404040) border-box`,
        '&:hover': {
            background: `linear-gradient(rgb(29, 29, 29),rgb(20, 65, 81)) padding-box, 
            linear-gradient(to top,rgb(50, 81, 93), #404040) border-box`,
        },
        '&:not(:disabled)': {
            transition: 'box-shadow 0.3s ease-in-out',
        },
        // Improve touch target size for mobile
        touchAction: 'manipulation',
    },
    promptButtonText: {
        // transform: 'skew(10deg)',
        lineHeight: '1.2',
        fontSize: { xs: '0.6rem', sm: '0.9rem', md: '1.05rem' },
        textAlign: 'center',
        '& :disabled': {
            brightness: '0.7',
        },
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

            <StyledDialog
                open={passConfirmationOpen}
                onClose={cancelPass}
                maxWidth="sm"
                fullWidth
            >
                <StyledDialogTitle sx={{ textAlign: 'center' }}>
                    Confirm Pass
                </StyledDialogTitle>
                <StyledDialogContent>
                    <Typography sx={{ textAlign: 'center' }}>
                        Are you sure you want to pass?
                    </Typography>
                </StyledDialogContent>
                <StyledDialogActions sx={{ gap: 2 }}>
                    {pendingPassButton && (
                        <Button
                            variant="contained"
                            onClick={confirmPass}
                            sx={{
                                ...styles.promptButton,
                                ...actionTrayStyles(pendingPassButton, false),
                                minWidth: '120px',
                            }}
                        >
                            <Box sx={styles.promptButtonText}>
                                {pendingPassButton.text} (␣)
                            </Box>
                        </Button>
                    )}
                    <Button
                        variant="contained"
                        onClick={cancelPass}
                        sx={{
                            ...styles.promptButton,
                            minWidth: '120px',
                        }}
                    >
                        <Box sx={styles.promptButtonText}>
                            Cancel (Esc)
                        </Box>
                    </Button>
                </StyledDialogActions>
            </StyledDialog>
        </>
    );
};


const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const actionTrayStyles = (button: IButtonsProps, disabled = false) => {

        if (button.arg === 'pass') {
            return disabled ? {} : {
                width: 'fit-content',
                background: `linear-gradient(rgb(29, 29, 29), #3d3a0a) padding-box, 
                    linear-gradient(to top, #b3a81c, #3d3a0a) border-box`,
                '&:hover': {
                    background: `linear-gradient(rgb(29, 29, 29),rgb(81, 77, 20)) padding-box, 
                    linear-gradient(to top, #d4c82a, #3d3a0a) border-box`,
                    boxShadow: '0 0 8px rgba(204, 172, 0, 0.7)',
                    border: '1px solid rgba(220, 185, 0, 0.7)',
                },
                '&:not(:disabled)': {
                    animation: `${pulseYellowBorder} 4s infinite ease-in-out`,
                    boxShadow: '0 0 6px rgba(204, 172, 0, 0.5)',
                    border: '1px solid rgba(204, 172, 0, 0.5)',
                },
            };
        }
        if (button.arg === 'done') {
            return disabled ? {} : {
                background: `linear-gradient(rgb(29, 29, 29), #0a3d1e) padding-box, 
                    linear-gradient(to top, #1cb34a, #0a3d1e) border-box`,
                '&:hover': {
                    background: `linear-gradient(rgb(29, 29, 29),rgb(20, 81, 40)) padding-box, 
                    linear-gradient(to top, #2ad44c, #0a3d1e) border-box`,
                    boxShadow: '0 0 8px rgba(0, 170, 70, 0.7)',
                    border: '1px solid rgba(0, 200, 90, 0.7)',
                },
                '&:not(:disabled)': {
                    animation: `${pulseGreenBorder} 4s infinite ease-in-out`,
                    boxShadow: '0 0 6px rgba(0, 170, 70, 0.5)',
                    border: '1px solid rgba(0, 170, 70, 0.5)',
                },
            };
        }

        if (button.arg === 'cancel') {
            return disabled ? {} : {
                background: `linear-gradient(rgb(29, 29, 29), #641515) padding-box, 
                    linear-gradient(to top, #b82121, #641515) border-box`,
                '&:hover': {
                    background: `linear-gradient(rgb(29, 29, 29),rgb(110, 25, 25)) padding-box, 
                    linear-gradient(to top, #e02929, #641515) border-box`,
                    boxShadow: '0 0 8px rgba(230, 0, 60, 0.7)',
                    border: '1px solid rgba(255, 0, 70, 0.7)',
                },
                '&:not(:disabled)': {
                    animation: `${pulseRedBorder} 4s infinite ease-in-out`,
                    boxShadow: '0 0 6px rgba(230, 0, 60, 0.5)',
                    border: '1px solid rgba(230, 0, 60, 0.5)',
                },
            };
        }

    return {};
};

interface IPromptButtonProps {
    button: IButtonsProps;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
    onPassClick?: (button: IButtonsProps) => void;
}

const PromptButton: React.FC<IPromptButtonProps> = ({ button, sendGameMessage, disabled, onPassClick }) => {
    const { isPortrait } = useScreenOrientation();
    const styles = createStyles(isPortrait);

    return (
        <Button
            variant="contained"
            sx={{ ...styles.promptButton, ...actionTrayStyles(button, button.disabled) }}
            onClick={() => sendGameMessage([button.command, button.arg, button.uuid])}
            disabled={disabled}
        >
            <Box sx={styles.promptButtonText}>
                {button.text}
                {(button.arg === 'pass' || button.arg === 'passAbility') && ' (␣)'}
                {button.arg === 'done' && ' (↵)'}
                {button.arg === 'cancel' && ' (esc)'}
            </Box>
        </Button>
    );
};

export default CardActionTray;
