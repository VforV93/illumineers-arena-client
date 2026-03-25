import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import { ClaimVictoryButton } from '@/app/_components/_sharedcomponents/ClaimVictory/ClaimVictoryButton';
import { useClaimVictoryAction } from '@/app/_hooks/useClaimVictoryAction';
import {
    useGameSidebarData,
} from '../../_gameSidebar/GameSidebarShared';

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

export function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

const CardActionTray: React.FC<ICardActionTrayProps> = ({ isChatFocused }) => {
    const { isPortrait } = useScreenOrientation();
    const { sendGameMessage } = useGame();
    const { canClaimVictory, claimVictoryDeadline, claimVictory } = useClaimVictoryAction();

    const {
        playerCountdown,
        playerTimerSx,
        playerState,
        isPlayerTurn,
    } = useGameSidebarData();

    const [passConfirmationOpen, setPassConfirmationOpen] = useState(false);
    const [pendingPassButton, setPendingPassButton] = useState<IButtonsProps | null>(null);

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

    const visibleButtons = useMemo(() => {
        if (!showTrayButtons()) return [];
        return playerState.promptState.buttons.filter(
            (button: IButtonsProps) => !(button.arg === 'questAll' && button.disabled)
        );
    }, [playerState.promptState, showTrayButtons]);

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
    }, [playerState.promptState, sendGameMessage, showTrayButtons, isChatFocused, handlePassClick]);

    // useEffect(() => {
    //     if (getConnectedPlayerPrompt()?.promptType !== 'resource') {
    //         setResourcePromptDoneButtonOverride(null);
    //     }
    // }, [gameState]);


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
                    {visibleButtons.map((button: IButtonsProps) => (
                        <PromptButton
                            key={button.arg}
                            button={button}
                            sendGameMessage={sendGameMessage}
                            disabled={button.disabled}
                            onPassClick={handlePassClick}
                        />
                    ))}
                    {canClaimVictory && (
                        <ClaimVictoryButton
                            deadline={claimVictoryDeadline}
                            onClaim={claimVictory}
                            isMobile={true}
                        />
                    )}
                </Box>
                {isPlayerTurn && (
                    <Typography sx={playerTimerSx}>{formatTime(playerCountdown)}</Typography>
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
                        <AppButton variant="cancel" onClick={cancelPass} className="min-w-[120px]">
                            Cancel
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


interface IPromptButtonProps {
    button: IButtonsProps;
    sendGameMessage: (args: [string, string, string]) => void;
    disabled?: boolean;
    onPassClick?: (button: IButtonsProps) => void;
}

const PromptButton: React.FC<IPromptButtonProps> = ({ button, sendGameMessage, disabled, onPassClick }) => {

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

export default CardActionTray;
