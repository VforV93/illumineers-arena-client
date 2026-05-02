import React, { useState } from 'react';
import { Box, PopoverOrigin, Typography } from '@mui/material';
import Image, { ImageProps } from 'next/image';
import { useDrag, useDragLayer } from 'react-dnd';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { CardActionType, CardStyle, ICardData, Keyword, KeywordName } from './CardTypes';
import { GAME_CARD_DRAG_TYPE, IN_PLAY_EXERTED_CHARACTER_ROTATE_DEG } from '@/app/_constants/constants';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import { getBorderColor, getAdditionalStrength, hasLegalAction } from './cardUtils';
import { DistributionEntry } from '@/app/_hooks/useDistributionPrompt';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import StrengthIcon from './StrengthIcon';
import WillpowerIcon from './WillpowerIcon';
import LocationMoveCostIcon from './LocationMoveCostIcon';
import Keywords from './Keywords';
import CardValueAdjuster from './CardValueAdjuster';
import { BlackTooltip } from './BlackTooltip';
import UnderCardsIndicator from './UnderCardsIndicator';
import { cardHoloStyle, isHolo as isHoloChecker } from './HoloUtils';
import { useUnderCards } from '@/app/_hooks/useUnderCards';
import { Rarity } from './CardTypes';
import CardActionPanel from './CardActionPanel';

interface IGameCardProps {
    card: ICardData;
    onClick?: () => void;
    disabled?: boolean;
    subcards?: ICardData[];
    cardStyle?: CardStyle;
    isFading?: boolean;
    cardback?: string;
    preservePopupsOnClick?: boolean;
    /** Su pointer coarse: ref con UUID carta armata per drag (stesso tick del TouchBackend). */
    handDragArmUuidRef?: React.MutableRefObject<string | null>;
}

// ---------------------------------------------------------------------------
// ImageWithFallback helper — defined before the main component for readability
// ---------------------------------------------------------------------------

const ImageWithFallback = (props: ImageProps) => {
    const fallbackSrc = '/lorcana/cardbacks/card-back-1.webp';
    const [error, setError] = useState(false);

    return (
        <Image
            {...props}
            alt={props.alt ?? ''}
            onError={(_e) => setError(true)}
            src={error ? fallbackSrc : props.src}
        />
    );
};

// ---------------------------------------------------------------------------
// useGameCardStyles — extracts all memoised style/class values from the component
// ---------------------------------------------------------------------------

interface UseGameCardStylesInput {
    borderColor: string | null;
    card: ICardData;
    cardInPlay: boolean;
    distributeHealing: boolean;
    moveDamage: boolean;
    distributeInk: boolean;
    isOpponentEffect: boolean | undefined;
    isAnyCardDragging: boolean;
    isHolo: boolean | undefined;
    clickDisabled: () => boolean;
}

function useGameCardStyles({
    borderColor,
    card,
    cardInPlay,
    distributeHealing,
    moveDamage,
    distributeInk,
    isOpponentEffect,
    isAnyCardDragging,
    isHolo,
    clickDisabled,
}: UseGameCardStylesInput) {
    return React.useMemo(() => ({
        cardContainer: {
            position: 'relative',
            backgroundColor: card.keywords && card.keywords.length > 0 ? 'black' : 'transparent',
            borderRadius: '0.5rem',
            height: '100%',
            width: '100%',
            maxHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            '&:hover': {
                cursor: clickDisabled() ? 'normal' : 'pointer',
                '& .zoom-icon': {
                    opacity: 1,
                    visibility: 'visible',
                }
            },
        },
        cardImage: {
            height: '100%',
            maxWidth: '100%',
            objectFit: 'fill' as const,
            borderRadius: '0.5rem',
            objectPosition: 'bottom',
            aspectRatio: cardInPlay && card.type === 'location' ? '748 / 376' : cardInPlay ? '367 / 376' : '1 / 1.4',
            filter: `${card.freshInk ? 'saturate(1.5) ' : ''} ${card.exerted && (card.zone !== 'inkwell' && card.zone !== 'location') ? 'grayscale(70%)' : ''}`,
        },
        imageWrapper: {
            height: '100%',
            overflow: cardInPlay ? 'visible' : 'hidden',
        },
        card: {
            borderRadius: '0.5rem',
            border: isAnyCardDragging ? '0px solid transparent' : borderColor && card.selected && card.zone !== 'hand' ? `2px solid ${borderColor}` : isOpponentEffect && card.selectable ? '2px solid rgba(198, 4, 198, 1)' : borderColor ? `2px solid ${borderColor}` : '0px solid transparent',
            boxShadow: isAnyCardDragging ? 'none' : borderColor && card.selected && card.zone !== 'hand' ? `0 0 7px 3px ${borderColor}` : 'none',
            boxSizing: 'border-box',
            display: cardInPlay ? 'grid' : 'flex',
            '&:hover': {
                boxShadow: borderColor && card.zone !== 'hand' ? `0 0 20px 0px ${borderColor}` : 'none',
            },
        },
        cardHolo: isHolo
            ? cardHoloStyle((card as ICardData).variant?.variantCardId || card.id || '', card.variant!.rarity as Rarity, card.variant?.effect)
            : {},
        cardOverlay: {
            borderRadius: '0.5rem',
            position: 'absolute',
            width: '100%',
            height: '100%',
            filter: 'none',
            clickEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        },
        strengthIcon: {
            position: 'absolute',
            zIndex: 10,
            aspectRatio: '1',
            height: '35%',
            display: 'flex',
            bottom: '8%',
            right: '23%',
            justifyContent: 'center',
        },
        willpowerIcon: {
            position: 'absolute',
            zIndex: 9,
            aspectRatio: '59/75',
            height: '35%',
            display: 'flex',
            bottom: '6%',
            right: '0',
            lineHeight: '1',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationMoveCostIcon: {
            position: 'absolute',
            zIndex: 9,
            aspectRatio: '59/75',
            height: '35%',
            display: 'flex',
            bottom: '6%',
            left: '0',
            lineHeight: '1',
            alignItems: 'center',
            justifyContent: 'center',
        },
        damageIcon: {
            containerType: 'size',
            position: 'absolute',
            zIndex: 1,
            width: '21%',
            height: '50%',
            display: 'flex',
            right: '4%',
            bottom: '34%',
            background: 'linear-gradient(180deg, rgba(255, 0, 0, 0) 40%, rgba(255, 0, 0, 0.911111) 65%, #FF0000 100%)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationDamageIcon: {
            width: '35%',
            height: '26%',
            display: 'flex',
            right: '10%',
            bottom: '12%',
            containerType: 'size',
            position: 'absolute',
            background: 'linear-gradient(90deg, rgba(255, 0, 0, 0) 40.44%, rgba(255, 0, 0, 0.911111) 65%, #FF0000 102.56%)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        locationDamageNumber: {
            fontSize: '45cqh',
            fontWeight: '700',
            left: '16%',
            bottom: '5%',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        damageNumber: {
            fontSize: '22cqh',
            fontWeight: '700',
            position: 'relative',
            top: '20%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        upgradeIcon: {
            width: '100%',
            aspectRatio: '4.85',
            display: 'flex',
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'content-box',
        },
        upgradeName: {
            fontSize: 'clamp(4px, .65vw, 12px)',
            marginTop: '2px',
            fontWeight: '800',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            color: 'black',
            textAlign: 'center',
            userSelect: 'none'
        },
        freshInkIcon: {
            zIndex: 2,
            position: 'absolute',
            width: '100%',
            aspectRatio: '1',
            backgroundSize: 'contain',
            backgroundPosition: 'bottom',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'overlay',
            opacity: '1',
            backgroundImage: 'url(/lorcana/game/fresh_ink.png)',
        },
        isHidden: {
            position: 'absolute',
            width: '28%',
            aspectRatio: '1 / 1',
            top: '-5%',
            left: '-4%',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: 'url(/HiddenIcon.png)',
        },
        inLocationIcon: {
            position: 'absolute',
            width: '28%',
            top: '-5%',
            aspectRatio: '1 / 1',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: 'url(/lorcana/game/castle.svg)',
        },
        loreIcon: {
            aspectRatio: '25 / 36',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundImage: card.zone === 'location' ? 'url(/lorcana/game/point_location.png)' : 'url(/lorcana/game/point.png)',
        },
        loreBoxContainer: {
            position: 'absolute',
            zIndex: 2,
            display: 'flex',
            flexDirection: card.zone === 'location' ? 'row' : 'row-reverse',
            alignItems: 'center',
            justifyContent: card.zone === 'location' ? 'center' : 'end',
            left: 0,
            right: 0,
            height: '25%',
            margin: '0 auto',
            top: card.zone === 'location' ? 'auto' : '0%',
            bottom: card.zone === 'location' ? '0%' : 'auto',
        },
        loreBox: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: card.zone === 'location' ? 'center' : 'flex-end',
            position: 'relative',
            zIndex: 3,
            height: '100%',
        },
        loreFont: {
            fontSize: '1em',
            fontWeight: '700',
            textShadow: '0px 0px 3px black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        unimplementedAlert: {
            position: 'absolute',
            top: '25%',
            left: '25%',
            display: card.unimplemented ? 'flex' : 'none',
            backgroundImage: 'url(/not-implemented.svg)',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            width: '50%',
            height: '50%',
        },
        damageCounterContainer: {
            containerType: 'size',
            position: 'absolute',
            zIndex: 2,
            width: '20%',
            height: '20%',
            display: 'flex',
            right: '40%',
            top: '40%',
            background: (distributeHealing || moveDamage)
                ? 'rgba(0, 186, 255, 1)'
                : distributeInk
                    ? 'rgba(123, 97, 255, 1)'
                    : 'rgba(255, 0, 0, 1)',
            borderRadius: '0.5rem',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            alignItems: 'center',
            justifyContent: 'center',
        },
        damageCounter: {
            fontSize: '60cqw',
            fontWeight: '700',
            position: 'relative',
            top: '0%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
            color: 'white',
            width: '2.5rem',
            aspectRatio: '1 / 1',
            filter: 'drop-shadow(0 4px 4px 0 #00000040)',
            textShadow: '1px 1px #00000033'
        },
        keywordDivider: {
            fontSize: '0.9rem',
            textAlign: 'center',
            color: 'white',
            width: '100%',
            borderRadius: '0 0 0.5rem 0.5rem',
            mb: '0px',
            position: 'relative',
            height: '2rem',
        },
        capturedCardsDivider: {
            fontSize: '11px',
            fontWeight: 'bold',
            textAlign: 'center',
            color: 'white',
            width: '100%',
            backgroundColor: 'black',
            mb: '0px',
            position: 'relative'
        },
        shiftBox: {
            zIndex: 3,
            display: 'flex',
            position: 'absolute',
            right: '4%',
            top: '20%',
            width: '20%',
            aspectRatio: '1',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            borderRadius: '0.375rem',
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                transform: 'scale(1.3)',
            },
        },
        shiftIcon: {
            width: '100%',
            aspectRatio: '1',
            backgroundImage: 'url(/lorcana/game/shift.svg)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            flexShrink: 0,
        },
        zoomIcon: {
            position: 'absolute',
            display: 'flex',
            bottom: card.zone === 'location' ? '2px' : 'auto',
            left: card.zone === 'location' ? '20%' : '50%',
            transform: card.zone === 'location' ? 'none' : 'translate(-50%, 0)',
            height: '1.5rem',
            aspectRatio: '1',
            background: `linear-gradient(${card.zone === 'location' ? '0deg' : '180deg'}, rgb(0 0 0), rgb(0 0 0 / 0%))`,
            cursor: 'pointer',
            zIndex: 3,
            opacity: 0.8,
            visibility: 'hidden',
            transition: 'opacity 0.2s ease, visibility 0.2s ease',
            alignItems: 'center',
            justifyContent: 'center',
        },
        hitEffect: {
            animation: 'hit-flash 220ms ease forwards',
            zIndex: 5,
            '&::after': {
                content: '""',
                position: 'absolute',
                inset: 0,
                borderRadius: '12px',
                background: 'rgba(188, 4, 4, 0.97)',
                mixBlendMode: 'screen',
                pointerEvents: 'none',
                animation: 'flashFade 260ms ease',
            },
        },
        shakeEffect: {
            animation: 'shake 300ms cubic-bezier(.4,.2,.8,.9)',
        },
        fadeOutEffect: {
            animation: 'fadeOut 500ms ease forwards',
            pointerEvents: 'none',
        },
    }), [borderColor, card, cardInPlay, distributeHealing, moveDamage, distributeInk, isOpponentEffect, isAnyCardDragging, isHolo, clickDisabled]);
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const GameCard: React.FC<IGameCardProps> = ({
    card,
    onClick,
    cardStyle = CardStyle.Plain,
    subcards: _subcards = [],
    disabled = false,
    isFading = false,
    cardback = '1',
    preservePopupsOnClick = false,
    handDragArmUuidRef,
}) => {
    const { sendGameMessage, connectedPlayer, getConnectedPlayerPrompt, distributionPromptData, gameState } = useGame();
    const { clearPopups, togglePopup } = usePopup();

    const distributePromptType = gameState?.players[connectedPlayer]?.promptState.distributeAmongTargets?.type;
    const distributeHealing = distributePromptType === 'distributeHealing';
    const moveDamage = distributePromptType === 'moveDamage';
    const distributeInk = distributePromptType === 'distributeInk';
    const isOpponentEffect = gameState?.players[connectedPlayer]?.promptState.isOpponentEffect;

    const cardInPlayersHand = card.controllerId === connectedPlayer && card.zone === 'hand';
    const cardInOpponentsHand = card.controllerId !== connectedPlayer && card.zone === 'hand';
    const cardInOpponentsInkwellNotVisible = card.zone === 'inkwell' && !card.id;

    const isHolo = card.variant && isHoloChecker(card.variant.rarity, card.variant?.effect);

    const cardUrl = s3URLByCard(card, cardStyle, cardback);
    const fullCardUrl = s3URLByCard(card, CardStyle.Plain, cardback);

    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewOpenElement,
        handlePreviewClose,
        popoverConfig,
        previewImage,
        setPreviewImage
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: cardInPlayersHand
            ? ({ vertical: -5, horizontal: 'center' } as unknown as PopoverOrigin)
            : ({ vertical: 'center', horizontal: -5 } as unknown as PopoverOrigin),
        defaultTransformOrigin: cardInPlayersHand
            ? { vertical: 'bottom', horizontal: 'center' }
            : { vertical: 'center', horizontal: 'right' },
    });
    const [isHit, setIsHit] = React.useState<boolean>(false);
    const [isShaking, setIsShaking] = React.useState<boolean>(false);
    const [showActionPanel, setShowActionPanel] = React.useState(false);

    const cardInPlay = cardStyle === CardStyle.InPlay;

    // Global drag state: true if any card is currently being dragged
    const { isAnyCardDragging } = useDragLayer((monitor) => ({
        isAnyCardDragging: monitor.isDragging(),
    }));

    // Track damage changes to trigger hit effect
    const prevDamageRef = React.useRef<number | undefined>(undefined);
    React.useEffect(() => {
        const currentDamage = card.damage || 0;
        const prevDamage = prevDamageRef.current;

        // Trigger effect when damage increases from any value (including 0)
        if ((prevDamage !== undefined) && (currentDamage > prevDamage) && (currentDamage > 0)) {
            setIsHit(true);
            setIsShaking(true);

            // Reset hit effect after animation
            const hitTimer = setTimeout(() => setIsHit(false), 220);
            const shakeTimer = setTimeout(() => setIsShaking(false), 300);

            return () => {
                prevDamageRef.current = currentDamage;
                clearTimeout(hitTimer);
                clearTimeout(shakeTimer);
            };
        }

        // Update previous damage reference
        prevDamageRef.current = currentDamage;
    }, [card.damage]);


    const guardedHandlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        if (cardInOpponentsHand) return;
        const imageUrl = event.currentTarget.getAttribute('data-card-url');
        if (!imageUrl) return;
        handlePreviewOpen(event, `url(${imageUrl})`);
    };

    const localPopoverConfig = (): { anchorOrigin: PopoverOrigin, transformOrigin: PopoverOrigin } => popoverConfig();

    const showValueAdjuster = () => {
        const prompt = getConnectedPlayerPrompt();

        // Ensure prompt is valid and conditions are met
        if (!prompt || prompt.promptType !== 'distributeAmongTargets' || !card.selectable || !distributionPromptData) {
            return false;
        }

        const maxTargets = prompt.distributeAmongTargets.maxTargets;
        const isInDistributionData = distributionPromptData.valueDistribution.some((item: DistributionEntry) => item.uuid === card.uuid);

        // If maxTargets is defined and already reached, allow only if the card is part of the selection
        if (maxTargets && distributionPromptData.valueDistribution.length >= maxTargets && !isInDistributionData) {
            return false;
        }

        return true;
    };

    const notImplemented = (c: ICardData) => c?.hasOwnProperty('unimplemented') && c.unimplemented;


    const defaultClickFunction = () => {
        if (card.selectable) {
            sendGameMessage(['cardClicked', card.uuid]);
        }
    };

    const clickDisabled = () => {
        return showValueAdjuster() || disabled || card.selectable === false;
    }

    const handleClick = () => {
        const prompt = getConnectedPlayerPrompt();
        // The server omits `promptType` from waiting prompts and strips the opponent's `promptState`
        // entirely from your view, so "opponent action window" is not visible via prompts alone.
        // `gameState.phase === 'action'` is authoritative for the main phase (ink + action window).
        const isActionWindow =
            prompt?.promptType === 'actionWindow';
        const isMyTurn = gameState?.players[connectedPlayer]?.isActivePlayer === true;

        // Open the card panel for any identified (visible) card during action window —
        // no legal-action requirement; the panel works as a card inspector too.
        // Hidden/face-down cards have no card.id so they naturally fall through.
        if ((isActionWindow || !isMyTurn) && card.id && !showValueAdjuster() && !disabled) {
            setShowActionPanel(true);
            return;
        }

        if (clickDisabled()) {
            return;
        }

        if (!preservePopupsOnClick && prompt?.selectCardMode !== 'multiple') {
            clearPopups();
        }
        (onClick || defaultClickFunction)();
    }

    const handleActionPanelAction = React.useCallback((actionType: CardActionType, abilityUuid?: string) => {
        const payload: Record<string, unknown> = { sourceCardUuid: card.uuid, actionType };
        if (abilityUuid) {
            payload.abilityUuid = abilityUuid;
        }
        sendGameMessage(['directAction', payload]);
        setShowActionPanel(false);
    }, [sendGameMessage, card.uuid]);

    const handleActionPanelClose = React.useCallback(() => {
        setShowActionPanel(false);
    }, []);

    const subcardClick = (subCard: ICardData) => {
        if (subCard.selectable) {
            handlePreviewClose();
            setPreviewImage(null);
            sendGameMessage(['cardClicked', subCard.uuid]);
        }
    }

    const { isUnderCardsSelectable, handleUnderCardsClick } = useUnderCards(card, cardback);

    const canDragCard = (): boolean => {
        if (!card.selectable || disabled) return false;
        if (card.controllerId !== connectedPlayer) return false;
        const promptType = getConnectedPlayerPrompt()?.promptType;

        if (card.zone === 'hand') {
            const base = promptType === 'ink' || promptType === 'actionWindow';
            if (!base) return false;
            if (handDragArmUuidRef) {
                return handDragArmUuidRef.current === card.uuid;
            }
            return true;
        }

        if (card.zone === 'character' || card.zone === 'location') {
            const hasDraggableAction =
                !!card.questValue ||
                hasLegalAction(card, CardActionType.MoveToLocation) ||
                hasLegalAction(card, CardActionType.Challenge);

            return hasDraggableAction && promptType === 'actionWindow';
        }

        return false;
    };

    /** Drag gating for `touchAction` only (no hand arm ref — avoids reading refs during render). */
    const canDragForTouchAction = (): boolean => {
        if (!card.selectable || disabled) return false;
        if (card.controllerId !== connectedPlayer) return false;
        const promptType = getConnectedPlayerPrompt()?.promptType;

        if (card.zone === 'hand') {
            const base = promptType === 'ink' || promptType === 'actionWindow';
            return base;
        }

        if (card.zone === 'character' || card.zone === 'location') {
            const hasDraggableAction =
                !!card.questValue ||
                hasLegalAction(card, CardActionType.MoveToLocation) ||
                hasLegalAction(card, CardActionType.Challenge);

            return hasDraggableAction && promptType === 'actionWindow';
        }

        return false;
    };

    const cardElementRef = React.useRef<HTMLDivElement | null>(null);
    const longPressTimerRef = React.useRef<number | undefined>(undefined);
    const touchStartPosRef = React.useRef<{ x: number; y: number } | null>(null);

    const [{ isDragging }, dragRef, dragPreview] = useDrag({
        type: GAME_CARD_DRAG_TYPE,
        item: () => ({
            card,
            originRect: cardElementRef.current?.getBoundingClientRect() ?? null,
        }),
        canDrag: canDragCard,
        collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    });

    // Single drag effect: hide the native HTML5 ghost, close the action panel,
    // and cancel any pending long-press / preview whenever a drag is active.
    React.useEffect(() => {
        dragPreview(getEmptyImage(), { captureDraggingState: true });

        if (isDragging || isAnyCardDragging) {
            setShowActionPanel(false);
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = undefined;
            handlePreviewClose();
        }
    }, [dragPreview, isDragging, isAnyCardDragging, handlePreviewClose]);

    // Close the panel when legal actions actually change (content), not when a new array
    // reference arrives with the same payload — otherwise the panel closes as soon as it opens.
    const legalActionsKey = React.useMemo(
        () => JSON.stringify(card.legalActions ?? []),
        [card.legalActions],
    );
    React.useEffect(() => {
        setShowActionPanel(false);
    }, [legalActionsKey]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        if (cardInOpponentsHand || cardInOpponentsInkwellNotVisible) return;
        const t = e.touches[0];
        touchStartPosRef.current = { x: t.clientX, y: t.clientY };
        longPressTimerRef.current = window.setTimeout(() => {
            if (cardElementRef.current) {
                handlePreviewOpenElement(cardElementRef.current, `url(${fullCardUrl})`);
            }
        }, 500);
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (!touchStartPosRef.current || longPressTimerRef.current === undefined) return;
        const t = e.touches[0];
        const dx = t.clientX - touchStartPosRef.current.x;
        const dy = t.clientY - touchStartPosRef.current.y;
        if (Math.hypot(dx, dy) > 10) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = undefined;
        }
    };

    const handleTouchEnd = () => {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = undefined;
        touchStartPosRef.current = null;
        handlePreviewClose();
    };

    const borderColor = getBorderColor(card, connectedPlayer, getConnectedPlayerPrompt()?.promptType, cardStyle);
    const distributionAmount = distributionPromptData?.valueDistribution.find((item: DistributionEntry) => item.uuid === card.uuid)?.amount || 0;

    const styles = useGameCardStyles({
        borderColor,
        card,
        cardInPlay,
        distributeHealing,
        moveDamage,
        distributeInk,
        isOpponentEffect,
        isAnyCardDragging,
        isHolo,
        clickDisabled,
    });

    const baseRotate =
        card.exerted && card.zone !== 'inkwell' && card.zone !== 'location'
            ? IN_PLAY_EXERTED_CHARACTER_ROTATE_DEG
            : 0;

    const combinedRef = React.useCallback(
        (node: HTMLDivElement | null) => {
            cardElementRef.current = node;
            (dragRef as unknown as (instance: HTMLDivElement | null) => void)(node);
        },
        [dragRef],
    );

    return (
        <Box
            ref={combinedRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            sx={{
                ...styles.cardContainer,
                ...(isFading && styles.fadeOutEffect),
                // FanCardInScroll owns touchAction for coarse-pointer hand cards;
                // don't override it here so the single-level declaration stays authoritative.
                ...(card.zone !== 'hand' || !handDragArmUuidRef
                    ? {
                        touchAction: canDragForTouchAction()
                            ? card.zone === 'hand'
                                ? 'pan-x'
                                : 'none'
                            : 'auto',
                    }
                    : {}),
                transform: isDragging
                    ? `rotate(${baseRotate}deg) scale(0.9)`
                    : `rotate(${baseRotate}deg)`,
                opacity: isDragging ? 0.7 : 1,
            }}
        >
            <Box
                sx={{
                    ...styles.card,
                    ...(isHit && styles.hitEffect),
                    ...(isShaking && styles.shakeEffect),
                    ...(isHolo && cardInPlay && styles.cardHolo),
                }}
                onClick={handleClick}
                className={`game-card ${isHit ? 'hit' : ''} ${isShaking ? 'shake' : ''} ${isFading ? 'fading' : ''}`}

                data-card-type={card.printedType}
                data-card-id={card.setId ? card.setId.set + '_' + card.setId.number : card.id}
            >
                <Box sx={styles.imageWrapper}>

                    <span style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)', borderRadius: '0 0 0.5rem 0.5rem' }}>
                        <ImageWithFallback
                            key={cardUrl}
                            src={cardUrl}
                            alt={`${card.printedType || 'Card'} image`}
                            width={667}
                            height={676}
                            style={{ ...styles.cardImage, WebkitUserDrag: 'none' } as React.CSSProperties}
                            draggable={false}
                            unoptimized
                        />
                    </span>
                </Box>
                {/* track subcards to avoid linter complaining about unused prop */}
                <Box sx={{ display: 'none' }} data-subcards-count={_subcards.length} />
                {notImplemented(card) && (
                    <BlackTooltip
                        title="This card is not fully implemented yet and may not function properly."
                        placement="top"
                    >
                        <Box sx={styles.unimplementedAlert} />
                    </BlackTooltip>
                )}

                {card.freshInk && (
                    <Box sx={styles.freshInkIcon} />
                )}

                {card.hidden && (
                    <Box sx={styles.isHidden} />
                )}

                {card.underCards && card.underCards.length > 0 && (
                    <UnderCardsIndicator
                        count={card.underCards.length}
                        onClick={handleUnderCardsClick}
                        zone={card.zone}
                        selectable={isUnderCardsSelectable}
                    />
                )}

                {/* {card.parentLocationId && card.zone === 'character' && (
                    <Box sx={styles.inLocationIcon} />
                )} */}

                {!!distributionAmount && (
                    <Box sx={styles.damageCounterContainer}>
                        <Typography variant="body1" sx={styles.damageCounter}>
                            {distributionAmount}
                        </Typography>
                    </Box>
                )}

                {!!card.questValue && ['character', 'location'].includes(card.zone ?? '') && card.questValue < 4 && !card.freshInk && (
                    <Box sx={styles.loreBoxContainer}>
                        {Array.from({ length: card.questValue }).map((_, index) => {
                            const move = `${((card.questValue ?? 0) - 1) * 5 / 2 - (index * 5)}%`;
                            return (
                                <Box sx={styles.loreBox} key={index} style={card.zone === 'location' ? { left: move } : { right: `-${index * 10}%` }}>
                                    <Box sx={styles.loreIcon} />
                                </Box>
                            );
                        })}
                    </Box>
                )}

                {!!card.questValue && ['character', 'location'].includes(card.zone ?? '') && card.questValue >= 4 && !card.freshInk && (
                    <Box sx={styles.loreBoxContainer}>
                        <Box sx={styles.loreBox} style={{ width: '100%' }}>
                            <Box sx={styles.loreIcon} />
                            <Typography sx={styles.loreFont}>x{card.questValue}</Typography>
                        </Box>
                    </Box>
                )}

                {cardStyle === CardStyle.InPlay && (
                    <>
                        {showValueAdjuster() && <CardValueAdjuster card={card} />}

                        <Keywords keywords={card.keywords || []} isLocation={card.zone === 'location'} />

                        {card.willpower !== undefined && <Box sx={styles.willpowerIcon}>
                            <WillpowerIcon variant={card.inkColors[0]} number={card.willpower || 0} holo={isHolo} additionalNumber={card.additionalWillpower ?? 0} />
                        </Box>
                        }
                        {card.strength !== undefined &&
                            <Box sx={styles.strengthIcon}>
                                <StrengthIcon variant={card.inkColors[0]} number={card.strength || 0} holo={isHolo} additionalNumber={getAdditionalStrength(card.keywords || [], card.additionalStrength, card.isAttacker ?? false)} />
                            </Box>
                        }

                        { }
                        {card.moveCost !== undefined &&
                            <Box sx={styles.locationMoveCostIcon}>
                                <LocationMoveCostIcon variant={card.inkColors[0]} number={card.moveCost} />
                            </Box>
                        }
                        {Number(card.damage) > 0 && (
                            <Box sx={card.zone === 'location' ? styles.locationDamageIcon : styles.damageIcon}>
                                <Typography sx={card.zone === 'location' ? styles.locationDamageNumber : styles.damageNumber}>
                                    -{card.damage}
                                </Typography>
                            </Box>
                        )}

                    </>
                )}

                {/* Zoom icon - appears on CSS hover */}
                {!cardInOpponentsHand && !cardInOpponentsInkwellNotVisible && (
                    <Box
                        className="zoom-icon"
                        onMouseEnter={guardedHandlePreviewOpen}
                        onMouseLeave={handlePreviewClose}
                        sx={styles.zoomIcon}
                        onClick={(event) => {
                            event.stopPropagation();
                            const imageUrl = event.currentTarget.getAttribute('data-card-url');
                            if (imageUrl) {
                                setPreviewImage(`url(${imageUrl})`);
                            }
                        }}
                        data-card-url={fullCardUrl}
                    >
                        <Typography sx={{
                            color: 'white',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                        }}>
                            i
                        </Typography>
                    </Box>
                )}
            </Box>

            {showActionPanel && (
                <CardActionPanel
                    card={card}
                    anchorRef={cardElementRef}
                    onAction={handleActionPanelAction}
                    onClose={handleActionPanelClose}
                    onShiftedCardMouseEnter={guardedHandlePreviewOpen}
                    onShiftedCardMouseLeave={handlePreviewClose}
                    onShiftedCardClick={subcardClick}
                    onUnderCardsClick={handleUnderCardsClick}
                    underCardsSelectable={isUnderCardsSelectable}
                />
            )}

            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={card.type}
                anchorOrigin={localPopoverConfig().anchorOrigin}
                transformOrigin={localPopoverConfig().transformOrigin}
            />

            {card.shiftedCards && card.shiftedCards.length > 0 && (
                <>

                    {card.shiftedCards.map((shiftedCard: ICardData) => {
                        return (
                            <Box
                                key={`shifted-${shiftedCard.uuid}`}
                                sx={{
                                    ...styles.shiftBox,
                                    // backgroundImage: `url(${cardUpgradebackground(shiftedCard)})`,
                                    cursor: shiftedCard.selectable ? 'pointer' : 'normal'
                                }}
                                onClick={() => subcardClick(shiftedCard)}
                                onMouseEnter={guardedHandlePreviewOpen}
                                onMouseLeave={handlePreviewClose}
                                data-card-url={s3URLByCard(shiftedCard)}
                                data-card-type={shiftedCard.printedType}
                                data-card-id={shiftedCard.setId ? shiftedCard.setId.set + '_' + shiftedCard.setId.number : shiftedCard.id}
                            >
                                <Box sx={styles.shiftIcon} />
                            </Box>
                        );
                    })}
                </>
            )}


        </Box>
    );
};

export default React.memo(GameCard);
