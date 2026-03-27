import React, { useCallback, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { PlayerTimerBadge } from '@/app/_components/_sharedcomponents/PlayerTimer/PlayerTimerBadge';
import { ClaimVictoryButton } from '@/app/_components/_sharedcomponents/ClaimVictory/ClaimVictoryButton';
import { useClaimVictoryAction } from '@/app/_hooks/useClaimVictoryAction';
import { useGameSidebarData } from '../../_gameSidebar/GameSidebarShared';
import { GamePromptButton } from '@/app/_components/Gameboard/_shared/GamePromptButton';
import {
    shouldShowGameTrayPromptButtons,
    type IGamePromptButton,
} from '@/app/_components/Gameboard/_shared/gamePromptTypes';
import {
    useGamePromptTrayShortcuts,
    usePassConfirmDialogShortcuts,
} from '@/app/_components/Gameboard/_shared/useGamePromptShortcuts';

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
});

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

    const { playerCountdown, playerTimerSx, playerState, isPlayerTurn } = useGameSidebarData();

    const [passConfirmationOpen, setPassConfirmationOpen] = useState(false);
    const [pendingPassButton, setPendingPassButton] = useState<IGamePromptButton | null>(null);

    const styles = createStyles(isPortrait);

    const showTrayButtons = useCallback(
        () => shouldShowGameTrayPromptButtons(playerState.promptState),
        [playerState.promptState]
    );

    const visibleButtons = useMemo(() => {
        if (!showTrayButtons()) return [];
        return playerState.promptState.buttons.filter(
            (button: IGamePromptButton) => !(button.arg === 'questAll' && button.disabled)
        );
    }, [playerState.promptState, showTrayButtons]);

    const handlePassClick = useCallback((button: IGamePromptButton) => {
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

    useGamePromptTrayShortcuts({
        enabled: showTrayButtons(),
        isChatFocused,
        buttons: playerState.promptState.buttons,
        sendGameMessage,
        onPassKeydown: handlePassClick,
    });

    usePassConfirmDialogShortcuts({
        open: passConfirmationOpen,
        pendingPassButton,
        cancelPass,
        confirmPass,
    });

    return (
        <>
            <Box display="flex" justifyContent="center" alignItems="center" gap={2} sx={styles.actionContainer}>
                <Box sx={styles.buttonsContainer}>
                    {visibleButtons.map((button: IGamePromptButton) => (
                        <GamePromptButton
                            key={button.arg}
                            button={button}
                            sendGameMessage={sendGameMessage}
                            disabled={button.disabled}
                            onPassClick={handlePassClick}
                            className="flex-1 min-w-[4.5rem]"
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
                {isPlayerTurn && <Typography sx={playerTimerSx}>{formatTime(playerCountdown)}</Typography>}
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
                            <GamePromptButton
                                button={pendingPassButton}
                                sendGameMessage={sendGameMessage}
                                overrideClick={confirmPass}
                                className="min-w-[120px]"
                            />
                        )}
                    </div>
                }
            >
                {null}
            </AppDialog>
        </>
    );
};

export default CardActionTray;
