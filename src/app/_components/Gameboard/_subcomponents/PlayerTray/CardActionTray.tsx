import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Box } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { keyframes } from '@mui/system';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { DistributionEntry } from '@/app/_hooks/useDistributionPrompt';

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
    const [resourcePromptDoneButtonOverride, setResourcePromptDoneButtonOverride] = useState<boolean | null>(null);
    const { sendGameMessage, gameState, connectedPlayer, distributionPromptData, getConnectedPlayerPrompt } = useGame();
    const playerState = gameState.players[connectedPlayer];


    const timeRemaining = useMemo(() => {
        return playerState.timeRemaining;
    }, [playerState]);

    const [countdown, setCountdown] = useState<number | undefined>(timeRemaining);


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

    // const buttonDisabled = useCallback((button: IButtonsProps) => {
    //     if (button.arg === 'done') {
    //         const distributeValues = playerState.promptState.distributeAmongTargets;
    //         if (distributeValues) {
    //             const damageSpent = distributionPromptData?.valueDistribution.reduce((acc: number, curr: DistributionEntry) => acc + curr.amount, 0) ?? 0;
    //             if ((!distributeValues.canChooseNoTargets && damageSpent === 0) || (!distributeValues.canDistributeLess && damageSpent > 0 && damageSpent < distributeValues.amount)) {
    //                 return true;
    //             }
    //         }

    //         // for a resource prompt, we disable the "done" button briefly to avoid double clicks
    //         if (getConnectedPlayerPrompt()?.promptType === 'ink') {
    //             if (resourcePromptDoneButtonOverride == null) {
    //                 setResourcePromptDoneButtonOverride(true);
    //                 setTimeout(() => {
    //                     setResourcePromptDoneButtonOverride(false);
    //                 }, 500);

    //                 return true;
    //             }

    //             return resourcePromptDoneButtonOverride;
    //         }
    //     }

    //     return !!button.disabled;
    // }, [playerState.promptState, distributionPromptData, getConnectedPlayerPrompt, resourcePromptDoneButtonOverride]);

    // Handle keyboard events for pass button
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (isChatFocused) {
                return;
            }

            if (event.code === 'Space' && showTrayButtons()) {
                const passButton = playerState.promptState.buttons.find((button: IButtonsProps) =>
                    button.arg === 'pass' || button.arg === 'passAbility'
                );

                if (passButton && !passButton.disabled) {
                    event.preventDefault();
                    sendGameMessage([passButton.command, passButton.arg, passButton.uuid]);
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
    }, [playerState.promptState, sendGameMessage, showTrayButtons, isChatFocused]);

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


    return (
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
                        />
                    ))}
            </Box>
            {timeRemaining !== undefined && countdown !== undefined && countdown >= 0 && (
                <Box sx={timerStyles.timeRemaining}>
                    {formatTime(countdown)}
                </Box>
            )}
        </Box>
    );
};


interface IPromptButtonProps {
    button: IButtonsProps;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
}

const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};


const PromptButton: React.FC<IPromptButtonProps> = ({ button, sendGameMessage, disabled }) => {
    const { isPortrait } = useScreenOrientation();
    const styles = createStyles(isPortrait);

    const actionTrayStyles = (button: IButtonsProps, disabled = false) => {
        // if (button.arg === 'claimInitiative') {
        //     return disabled ? {} : {
        //         background: `linear-gradient(rgb(29, 29, 29), #0a3b4d) padding-box, 
        //             linear-gradient(to top, #038FC3, #0a3b4d) border-box`,
        //         '&:hover': {
        //             background: `linear-gradient(rgb(29, 29, 29),rgb(20, 65, 81)) padding-box, 
        //             linear-gradient(to top, #038FC3, #0a3b4d) border-box`,
        //         },
        //         '&:not(:disabled)': {
        //             animation: `${pulseBorder} 4s infinite ease-in-out`,
        //             boxShadow: '0 0 6px rgba(0, 140, 255, 0.5)',
        //             border: '1px solid rgba(0, 140, 255, 0.5)',
        //         },
        //     };
        // }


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
    }

    return (
        <Button
            variant="contained"
            sx={{ ...styles.promptButton, ...actionTrayStyles(button, button.disabled) }}
            onClick={() => sendGameMessage([button.command, button.arg, button.uuid])}
            disabled={disabled}
        >
            <Box sx={styles.promptButtonText}>
                {button.text}
                {button.arg === 'pass' && ' (␣)'}
                {button.arg === 'done' && ' (↵)'}
                {button.arg === 'cancel' && ' (esc)'}
            </Box>
        </Button>
    );
};

export default CardActionTray;
