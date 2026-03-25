import React, { useCallback, useEffect, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { useDrop, useDragLayer } from 'react-dnd';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useGame } from '@/app/_contexts/Game.context';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import { PASS_REQUEST_EVENT } from '@/app/_components/Gameboard/gameBoardConstants';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { CardActionType, ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { hasLegalAction } from '@/app/_components/_sharedcomponents/Cards/cardUtils';
import { ClaimVictoryButton } from '@/app/_components/_sharedcomponents/ClaimVictory/ClaimVictoryButton';
import { useClaimVictoryAction } from '@/app/_hooks/useClaimVictoryAction';

interface IButtonsProps {
    command: string;
    arg: string;
    text: string;
    uuid: string;
    disabled?: boolean;
}

interface ICardActionTrayProps {
    isChatFocused: boolean;
    isMobile?: boolean;
}

const SING_TOGETHER_TRAY_ID = 'card-action-tray-sing-together';

const CardActionTrayNew: React.FC<ICardActionTrayProps> = ({ isChatFocused, isMobile = false }) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();
    const playerState = gameState.players[connectedPlayer];
    const dropHighlight = useDropHighlight();
    const { canClaimVictory, claimVictoryDeadline, claimVictory } = useClaimVictoryAction();

    // Detect if a SingTogether card is currently being dragged
    const draggedCard = useDragLayer((monitor) =>
        monitor.isDragging() ? (monitor.getItem() as { card: ICardData } | null)?.card ?? null : null
    );

    const isSingTogetherDragging =
        !!draggedCard &&
        hasLegalAction(draggedCard, CardActionType.PlayWithSingTogether) &&
        draggedCard.zone === 'hand' &&
        draggedCard.selectable &&
        draggedCard.controllerId === connectedPlayer &&
        playerState.promptState.promptType === 'actionWindow';

    const canDropSingTogether = (item: { card: ICardData }) => {
        const c = item.card;
        return (
            hasLegalAction(c, CardActionType.PlayWithSingTogether) &&
            c.zone === 'hand' &&
            c.selectable &&
            c.controllerId === connectedPlayer &&
            playerState.promptState.promptType === 'actionWindow'
        );
    };

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropSingTogether,
        drop: (item: { card: ICardData }) => {
            if (!canDropSingTogether(item)) return;
            sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'playWithSingTogether' }]);
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    useEffect(() => {
        if (isOver && canDrop && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.OTHER, SING_TOGETHER_TRAY_ID, 'playWithSingTogether');
            return () => dropHighlight.releaseHighlight(SING_TOGETHER_TRAY_ID);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(SING_TOGETHER_TRAY_ID);
    }, [isOver, canDrop, dropHighlight]);

    const showDropHighlight = isOver && canDrop;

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

    /** Pass button is rendered in GameSidebar; dispatch event so sidebar can open its confirmation dialog */
    const dispatchPassRequest = useCallback((button: IButtonsProps) => {
        window.dispatchEvent(new CustomEvent(PASS_REQUEST_EVENT, { detail: button }));
    }, []);

    // Handle keyboard events for pass button
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (target) {
                const tagName = target.tagName.toLowerCase();
                const isTextInput =
                    tagName === 'input' ||
                    tagName === 'textarea' ||
                    target.isContentEditable;
                if (isTextInput) return;
            }

            if (isChatFocused) return;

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
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [playerState.promptState, sendGameMessage, showTrayButtons, isChatFocused, dispatchPassRequest]);

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={{
                // Fixed size zone
                position: 'relative',
                width: isMobile ? 'auto' : '8rem',
                height: '100%',
                minWidth: '8rem',
                minHeight: '3.5rem',
                boxSizing: 'border-box',
                flexShrink: 0,
                // Zone base style matching other zones
                borderRadius: '0.5rem',
                backgroundColor: showDropHighlight || isSingTogetherDragging ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
                border: showDropHighlight
                    ? '2px solid var(--selection-green)'
                    : isSingTogetherDragging ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                ...(showDropHighlight && {
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                }),
                // Buttons layout
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                justifyContent: 'center',
                gap: '0.4rem',
                // padding: '0.35rem',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: '0.4rem',
                    flex: 1,
                    minHeight: 0,
                    justifyContent: 'center',
                }}
            >
                {/* Prompt buttons only — faded while dragging Sing Together; claim stays usable below */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: isMobile ? 'row' : 'column',
                        alignItems: 'stretch',
                        gap: '0.4rem',
                        opacity: isSingTogetherDragging ? 0.1 : 1,
                        pointerEvents: isSingTogetherDragging ? 'none' : 'auto',
                        transition: 'opacity 0.2s ease',
                    }}
                >
                    {visibleButtons.length > 0 ? (
                        visibleButtons.map((button: IButtonsProps) => (
                            <PromptButton
                                key={button.arg}
                                button={button}
                                sendGameMessage={sendGameMessage}
                                disabled={button.disabled}
                            />
                        ))
                    ) : !canClaimVictory ? (
                        <Typography
                            sx={{
                                color: 'rgba(255, 255, 255, 0.3)',
                                fontSize: '0.7rem',
                                lineHeight: 1.25,
                                textAlign: 'center',
                                px: 0.25,
                            }}
                        >
                            No action available
                        </Typography>
                    ) : null}
                </Box>
                {canClaimVictory && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                        <ClaimVictoryButton
                            deadline={claimVictoryDeadline}
                            onClaim={claimVictory}
                            isMobile={isMobile}
                            />
                    </Box>
                )}  
            </Box>

            {/* Singer SVG overlay — shown in front when dragging a SingTogether card */}
            {isSingTogetherDragging && (
                <Box sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    opacity: showDropHighlight ? 1 : 0.7,
                    transition: 'opacity 0.2s ease',
                }}>
                    <Box
                        component="img"
                        src="/lorcana/game/singerTogether.svg"
                        alt="Sing Together"
                        sx={{ width: 'auto', height: '100%' }}
                    />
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
            size="sm"
            onClick={() => sendGameMessage([button.command, button.arg, button.uuid])}
            disabled={disabled}
            className="w-full"
        >
            {button.text}
        </AppButton>
    );
};

export default CardActionTrayNew;
