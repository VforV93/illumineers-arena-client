import React, { useCallback, useEffect, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { useDrop, useDragLayer } from 'react-dnd';
import { useGame } from '@/app/_contexts/Game.context';
import { PASS_REQUEST_EVENT } from '@/app/_components/Gameboard/gameBoardConstants';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN } from '@/app/_contexts/dropHighlightStyles';
import { CardActionType, ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { hasLegalAction } from '@/app/_components/_sharedcomponents/Cards/cardUtils';
import { ClaimVictoryButton } from '@/app/_components/_sharedcomponents/ClaimVictory/ClaimVictoryButton';
import { useClaimVictoryAction } from '@/app/_hooks/useClaimVictoryAction';
import { GamePromptButton } from '@/app/_components/Gameboard/_shared/GamePromptButton';
import {
    shouldShowGameTrayPromptButtons,
    type IGamePromptButton,
} from '@/app/_components/Gameboard/_shared/gamePromptTypes';
import { useGamePromptTrayShortcuts } from '@/app/_components/Gameboard/_shared/useGamePromptShortcuts';

interface ICardActionTrayProps {
    isChatFocused: boolean;
    isMobile?: boolean;
    /** When false, Space/Enter/Esc/Shift+questAll tray shortcuts are disabled (e.g. compact chat overlay open). */
    promptShortcutsEnabled?: boolean;
}

const SING_TOGETHER_TRAY_ID = 'card-action-tray-sing-together';

const CardActionTrayNew: React.FC<ICardActionTrayProps> = ({
    isChatFocused,
    isMobile = false,
    promptShortcutsEnabled = true,
}) => {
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

    /** Space on pass: dispatch so the single pass-confirmation dialog can open (see usePassConfirmation). */
    const dispatchPassRequest = useCallback((button: IGamePromptButton) => {
        window.dispatchEvent(new CustomEvent(PASS_REQUEST_EVENT, { detail: button }));
    }, []);

    useGamePromptTrayShortcuts({
        enabled: showTrayButtons() && promptShortcutsEnabled,
        isChatFocused,
        buttons: playerState.promptState.buttons,
        sendGameMessage,
        onPassKeydown: dispatchPassRequest,
    });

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
                    boxShadow: DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN,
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
                        visibleButtons.map((button: IGamePromptButton) => (
                            <GamePromptButton
                                key={button.arg}
                                button={button}
                                sendGameMessage={sendGameMessage}
                                disabled={button.disabled}
                                className="w-full"
                                size="sm"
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
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                        opacity: showDropHighlight ? 1 : 0.7,
                        transition: 'opacity 0.2s ease',
                    }}
                >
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

export default CardActionTrayNew;
