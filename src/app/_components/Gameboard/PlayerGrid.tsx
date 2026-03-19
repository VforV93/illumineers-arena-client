import React, { useState, useRef, useEffect } from 'react';
import { Box, keyframes, useMediaQuery, useTheme } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useDrop, useDragLayer } from 'react-dnd';
import { useDragArrow } from '@/app/_contexts/DragArrow.context';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY, type DropActionType } from '@/app/_contexts/DropHighlight.context';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import GameCard from '../_sharedcomponents/Cards/GameCard';
import { ICardData, CardStyle, CardActionType } from '../_sharedcomponents/Cards/CardTypes';
import { ICardDataWithFade, LocationGroup } from './_subcomponents/useHandleCards';
import { useGame } from '@/app/_contexts/Game.context';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

interface PlayerGridProps {
    characters: ICardDataWithFade[];
    items: ICardDataWithFade[];
    locations: ICardDataWithFade[];
    newShiftedParentIds: Set<string>;
    locationsGrouped: LocationGroup[];
    /** When true, this is the opponent's grid (drop = challenge); when false, player's grid (drop = play). */
    isOpponent?: boolean;
}

type ColumnsNumber = {
    item: number;
    character: number;
    total: number;
};

interface LocationDropTargetProps {
    location: ICardDataWithFade;
    isOpponent: boolean;
    children: React.ReactNode;
    sx?: object;
    className?: string;
}

const LocationDropTarget: React.FC<LocationDropTargetProps> = ({
    location,
    isOpponent,
    children,
    sx,
    className,
}) => {
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const { setTargetRect } = useDragArrow();
    const dropHighlight = useDropHighlight();
    const elementRef = useRef<HTMLDivElement | null>(null);
    const id = `location-${location.uuid}`;

    const canDropMoveToLocation = (item: { card: ICardData }) => {
        if (isOpponent) return false;
        const c = item.card;
        if (
            !hasLegalAction(c, CardActionType.MoveToLocation) ||
            c.zone !== 'character' ||
            !c.selectable ||
            c.controllerId !== connectedPlayer ||
            gameState?.players[connectedPlayer]?.promptState?.promptType !== 'actionWindow'
        ) {
            return false;
        }

        const targets = c.legalActionDetails?.moveToLocation?.legalTargetUuids;
        return !!targets && targets.includes(location.uuid);
    };

    const canDropChallengeLocation = (item: { card: ICardData }) => {
        if (!isOpponent) return false;
        const c = item.card;
        const promptType = gameState?.players[connectedPlayer]?.promptState?.promptType;

        if (!promptType || promptType !== 'actionWindow') return false;
        if (!c.selectable || c.controllerId !== connectedPlayer) return false;
        if (!hasLegalAction(c, CardActionType.Challenge) || c.zone !== 'character') return false;

        const targets = c.legalActionDetails?.challenge?.legalTargetUuids;
        return !!targets && targets.includes(location.uuid);
    };

    const canDropOnLocation = (item: { card: ICardData }) =>
        isOpponent ? canDropChallengeLocation(item) : canDropMoveToLocation(item);

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropOnLocation,
        drop: (item: { card: ICardData }) => {
            if (!canDropOnLocation(item)) return;

            if (isOpponent) {
                sendGameMessage([
                    'directAction',
                    {
                        sourceCardUuid: item.card.uuid,
                        targetCardUuids: [location.uuid],
                        actionType: 'challenge',
                    },
                ]);
            } else {
                sendGameMessage([
                    'directAction',
                    {
                        sourceCardUuid: item.card.uuid,
                        targetCardUuids: [location.uuid],
                        actionType: 'moveToLocation',
                    },
                ]);
            }
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    useEffect(() => {
        if (isOver && canDrop && dropHighlight) {
            const actionType: DropActionType = isOpponent ? 'challenge' : 'moveToLocation';
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.CARD_IN_PLAY, id, actionType);
            return () => dropHighlight.releaseHighlight(id);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(id);
    }, [isOver, canDrop, dropHighlight, id, isOpponent]);

    const showDropHighlight =
        isOver &&
        canDrop &&
        (!dropHighlight || dropHighlight.shouldShowHighlight(id));

    useEffect(() => {
        if (isOver && canDrop && isOpponent && elementRef.current) {
            queueMicrotask(() => setTargetRect(elementRef.current!.getBoundingClientRect()));
        } else if (isOpponent) {
            setTargetRect(null);
        }
    }, [isOver, canDrop, isOpponent, setTargetRect]);

    const highlightStyles = showDropHighlight
        ? {
              outline: `2px solid ${isOpponent ? 'var(--selection-red)' : 'var(--selection-green)'}`,
              outlineOffset: '2px',
              borderRadius: '0.5rem',
              boxShadow: isOpponent
                  ? '0 0 12px rgba(255, 80, 80, 0.6)'
                  : '0 0 12px rgba(114, 249, 121, 0.4)',
          }
        : {};

    const combinedSx = Array.isArray(sx) ? [...sx, highlightStyles] : [sx || {}, highlightStyles];

    const mergeRefs = (el: HTMLDivElement | null) => {
        if (typeof dropRef === 'function') dropRef(el);
        else if (dropRef && typeof dropRef === 'object') (dropRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        elementRef.current = el;
    };

    return (
        <Box
            ref={mergeRefs}
            sx={combinedSx}
            className={className}
        >
            {children}
        </Box>
    );
};

interface CharacterDropTargetProps {
    character: ICardDataWithFade;
    isOpponent: boolean;
    children: React.ReactNode;
    sx?: object;
}

const CharacterDropTarget: React.FC<CharacterDropTargetProps> = ({ character, isOpponent, children, sx }) => {
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const { setTargetRect } = useDragArrow();
    const dropHighlight = useDropHighlight();
    const elementRef = useRef<HTMLDivElement | null>(null);
    const id = `character-${character.uuid}`;
    const dragItem = useDragLayer((m) =>
        m.isDragging() ? (m.getItem() as { card: ICardData } | null) : null
    );

    const canDropOnCharacter = (item: { card: ICardData }) => {
        const c = item.card;
        const promptType = gameState?.players[connectedPlayer]?.promptState?.promptType;

        if (!promptType || promptType !== 'actionWindow') return false;
        if (!c.selectable || c.controllerId !== connectedPlayer) return false;

        if (isOpponent) {
            // Dragging our character onto an opponent character to challenge a specific target
            if (!hasLegalAction(c, CardActionType.Challenge) || c.zone !== 'character') return false;
            const targets = c.legalActionDetails?.challenge?.legalTargetUuids;
            return !!targets && targets.includes(character.uuid);
        }

        const isFromHand = c.zone === 'hand';

        // Dragging a song from hand onto our character to play with sing
        const hasSingAction = hasLegalAction(
            c,
            CardActionType.PlayWithSing,
            CardActionType.PlayWithSingTogether
        );
        if (isFromHand && hasSingAction) {
            const singerTargets = c.legalActionDetails?.playWithSing?.legalSingerUuids;
            return !!singerTargets && singerTargets.includes(character.uuid);
        }

        // Dragging a shift character from hand onto our character to play with shift
        const hasShiftAction = hasLegalAction(c, CardActionType.PlayWithShift);
        if (isFromHand && hasShiftAction) {
            const shiftTargets = c.legalActionDetails?.playShift?.legalTargetUuids;
            return !!shiftTargets && shiftTargets.includes(character.uuid);
        }

        return false;
    };

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropOnCharacter,
        drop: (item: { card: ICardData }) => {
            if (!canDropOnCharacter(item)) return;

            if (isOpponent) {
                sendGameMessage([
                    'directAction',
                    {
                        sourceCardUuid: item.card.uuid,
                        targetCardUuids: [character.uuid],
                        actionType: 'challenge',
                    },
                ]);
            } else {
                const c = item.card;
                const isFromHand = c.zone === 'hand';
                const hasShiftAction = hasLegalAction(c, CardActionType.PlayWithShift);
                const actionType =
                    isFromHand && hasShiftAction ? 'playWithShift' : 'playWithSing';

                sendGameMessage([
                    'directAction',
                    {
                        sourceCardUuid: c.uuid,
                        targetCardUuids: [character.uuid],
                        actionType,
                    },
                ]);
            }
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    const getCharacterActionType = (): DropActionType => {
        if (isOpponent) return 'challenge';
        if (!dragItem?.card) return 'challenge';
        const c = dragItem.card;
        const isFromHand = c.zone === 'hand';
        const hasShiftAction = hasLegalAction(c, CardActionType.PlayWithShift);
        if (isFromHand && hasShiftAction) return 'playWithShift';
        return 'playWithSing';
    };

    useEffect(() => {
        if (isOver && canDrop && dropHighlight) {
            const actionType = getCharacterActionType();
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.CARD_IN_PLAY, id, actionType);
            return () => dropHighlight.releaseHighlight(id);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(id);
    }, [isOver, canDrop, dropHighlight, id, dragItem, isOpponent]);

    const showDropHighlight =
        isOver &&
        canDrop &&
        (!dropHighlight || dropHighlight.shouldShowHighlight(id));

    useEffect(() => {
        if (isOver && canDrop && isOpponent && elementRef.current) {
            queueMicrotask(() => {
                if (elementRef.current) setTargetRect(elementRef.current.getBoundingClientRect());
            });
        } else {
            setTargetRect(null);
        }
    }, [isOver, canDrop, isOpponent, setTargetRect]);

    const highlightStyles = showDropHighlight
        ? {
              outline: `2px solid ${isOpponent ? 'var(--selection-red)' : 'var(--selection-green)'}`,
              outlineOffset: '2px',
              borderRadius: '0.5rem',
              boxShadow: isOpponent
                  ? '0 0 12px rgba(255, 80, 80, 0.6)'
                  : '0 0 12px rgba(114, 249, 121, 0.4)',
          }
        : {};

    const combinedSx = Array.isArray(sx) ? [...sx, highlightStyles] : [sx || {}, highlightStyles];

    return (
        <Box ref={dropRef as unknown as React.Ref<HTMLDivElement>} sx={combinedSx}>
            <Box ref={elementRef} sx={{ width: '100%', height: '100%', minWidth: 0, minHeight: 0 }}>
                {children}
            </Box>
        </Box>
    );
};

const PlayerGrid: React.FC<PlayerGridProps> = ({
    characters,
    items,
    locations,
    newShiftedParentIds,
    locationsGrouped,
    isOpponent = false,
}) => {
    const { isPortrait } = useScreenOrientation();
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const dropHighlight = useDropHighlight();
    const gridId = `playzone-${isOpponent ? 'opponent' : 'player'}`;

    const canDropPlay = (item: { card: ICardData }) => {
        if (isOpponent) return false;
        const c = item.card;
        return (
            hasLegalAction(
                c,
                CardActionType.Play,
                CardActionType.PlayWithShift,
                CardActionType.PlayWithSing,
                CardActionType.PlayWithSingTogether
            ) &&
            c.zone === 'hand' &&
            c.selectable &&
            c.controllerId === connectedPlayer &&
            gameState?.players[connectedPlayer]?.promptState?.promptType === 'actionWindow'
        );
    };

    const canDropItem = (item: { card: ICardData }) => !isOpponent && canDropPlay(item);

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropItem,
        drop: (item: { card: ICardData }) => {
            if (!isOpponent && canDropPlay(item)) {
                sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'play' }]);
            }
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    useEffect(() => {
        if (isOver && canDrop && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.PLAYZONE, gridId, 'play');
            return () => dropHighlight.releaseHighlight(gridId);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(gridId);
    }, [isOver, canDrop, dropHighlight, gridId]);

    const showDropHighlight =
        isOver &&
        canDrop &&
        (!dropHighlight || dropHighlight.shouldShowHighlight(gridId));
    const theme = useTheme();
    const isXs = useMediaQuery(theme.breakpoints.only('xs'));
    const isSm = useMediaQuery(theme.breakpoints.only('sm'));
    const isMd = useMediaQuery(theme.breakpoints.only('md'));
    const isLg = useMediaQuery(theme.breakpoints.only('lg'));
    const isXl = useMediaQuery(theme.breakpoints.only('xl'));
    const isXxl = useMediaQuery(theme.breakpoints.only('xxl'));
    const isXxxl = useMediaQuery(theme.breakpoints.only('xxxl'));

    const columnsnumberLandscape = {
        xs: { item: 1, character: 6, total: 7 },
        sm: { item: 1, character: 6, total: 8 },
        md: { item: 1, character: 6, total: 8 },
        lg: { item: 1, character: 6, total: 8 },
        xl: { item: 2, character: 6, total: 9 },
        xxl: { item: 2, character: 6, total: 9 },
        xxxl: { item: 2, character: 6, total: 9 },
    };

    const columnsnumberPortrait = {
        xs: { item: 1, character: 4, total: 5 },
        sm: { item: 1, character: 6, total: 8 },
        md: { item: 1, character: 8, total: 10 },
        lg: { item: 1, character: 10, total: 11 },
        xl: { item: 1, character: 10, total: 12 },
    };

    const columnsNumber = isPortrait ? columnsnumberPortrait : columnsnumberLandscape;

    // Get current column number based on breakpoint
    const getCurrentColumnNumber = (): ColumnsNumber => {
        if (isXxxl) return ('xxxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxxl : columnsNumber.xl);
        if (isXxl) return ('xxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxl : columnsNumber.xl);
        if (isXl) return columnsNumber.xl;
        if (isLg) return columnsNumber.lg;
        if (isMd) return columnsNumber.md;
        if (isSm) return columnsNumber.sm;
        if (isXs) return columnsNumber.xs;
        return columnsNumber.lg; // fallback
    };

    const currentColumnNumber = getCurrentColumnNumber();

    const dropCardAnimation = keyframes`
        0% {
            transform: translateY(-80px) scale(0.95) rotateX(15deg);
            opacity: 0;
            box-shadow: 0 0 0 rgba(255,255,255,0);
        }
        60% {
            transform: translateY(5px) scale(1.02);
            opacity: 1;
            box-shadow: 0 25px 40px rgba(255,255,255,0.3);
        }
        80% {
            transform: translateY(0) scale(1);
            opacity: 1;
            box-shadow: 0 25px 40px rgba(255,255,255,0.3);
        }
        100% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
    `;

    const locationSpace = locationsGrouped.length > 0 ? 1 : 0;
    const repartitionSpace = {
        character: currentColumnNumber.total - (locationSpace * 2) - Math.min(items.length, currentColumnNumber.item),
        item: Math.min(items.length, currentColumnNumber.item),
        location: locationSpace,
        total: currentColumnNumber.total,
    }

    const styles = {
        playerGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gridTemplateColumns: `${locationSpace > 0 ? locationSpace * 2 + 'fr' : ''} repeat(${repartitionSpace.character}, 1fr) ${repartitionSpace.item > 0 ? repartitionSpace.item : 0}fr`,
            gridTemplateRows: '1fr 1fr',
            gridRow: '1 / 5',
            gridAutoFlow: 'row dense',
            gap: '0.3rem',
            paddingLeft: '0.2rem',
            flex: 1,
            padding: '0.1rem',
        },
        playerCharactersGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            paddingTop: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: `repeat(${repartitionSpace.character}, 1fr)`,
            gridAutoFlow: 'row dense',
            gridRow: '1 / 5',
            gridColumn: `${locationSpace + 1} / ${repartitionSpace.character + locationSpace + 1}`,
            alignContent: 'start',
            justifyContent: 'start',
            overflow: 'hidden scroll',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            '& > .location': {
                gridColumn: 'span 2',
                height: '100%',
            },
        },
        playerItemsGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            gridTemplateColumns: `repeat(${repartitionSpace.item}, 1fr)`,
            // gridTemplateRows: 'repeat(2, 1fr)',
            gridRow: '1 / 5',
            gridColumn: repartitionSpace.character + (locationsGrouped.length > 0 ? 1 : 0) + (items.length > 0 ? 1 : 0),
            alignContent: 'start',
            overflow: 'hidden scroll',
            // width: 'min-content',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        playerLocationsGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            gap: '35%',
            padding: '0.2rem',
            paddingTop: '25%',
            direction: 'ltr',
            gridRow: '1 / 5',
            gridColumn: '1',
            alignContent: 'start',
            justifyContent: 'start',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            overflow: 'scroll',
        },
        locationGroupBox: {
            display: 'flex',
            position: 'relative',
            flexDirection: 'column',
            gap: '0.3rem',
            margin: '0 auto',
            height: 'fit-content',
        },
        // locationCharactersRow: {
        //     display: 'grid',
        //     position: 'absolute',
        //     top: '-30%',
        //     left: '0',
        //     right: '0',
        //     zIndex: 10,
        //     pointerEvents: 'none',
        //     gridAutoFlow: 'column',
        //     gridAutoColumns: '46%',
        //     gridTemplateRows: '1fr',
        //     columnGap: '0.3rem',
        //     overflowX: 'auto',
        //     overflowY: 'hidden',
        //     padding: '0.2rem 0',
        //     // Ensure nice scroll behavior without affecting parent height
        //     msOverflowStyle: 'none',
        //     scrollbarWidth: 'thin',
        // },
        // Animation styles for shifted card entrance
        shiftedCardAnimation: {
            pointerEvents: 'auto',
            animation: `${dropCardAnimation} 1s ease forwards`,
            borderRadius: '0.5rem',
            // '@keyframes dropCard': {
            //     '0%': {
            //         transform: 'translateY(-80px) scale(0.95) rotateX(15deg)',
            //         opacity: 0,
            //         boxShadow: '0 0 0 rgba(255,255,255,0)',
            //     },
            //     '60%': {
            //         transform: 'translateY(5px) scale(1.02)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '80%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '100%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //     },
            // },
        },
    };

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.playerGridStyle,
                showDropHighlight && {
                    outline: '2px solid var(--selection-green)',
                    outlineOffset: '-2px',
                    borderRadius: '0.5rem',
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                },
            ]}
        >
            {(
                <Box sx={styles.playerCharactersGridStyle}>
                    {locations.map((card: ICardDataWithFade) => (
                        <LocationDropTarget
                            key={card.uuid}
                            location={card}
                            isOpponent={isOpponent}
                            className="location"
                        >
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </LocationDropTarget>
                    ))}
                    {characters.map((card: ICardDataWithFade) => (
                        <CharacterDropTarget
                            key={card.uuid}
                            character={card}
                            isOpponent={isOpponent}
                            sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}
                        >
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </CharacterDropTarget>
                    ))}
                </Box>
            )}
            {items.length > 0 && (
                <Box sx={styles.playerItemsGridStyle}>
                    {items.map((card: ICardDataWithFade) => (
                        <Box key={card.uuid}>
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </Box>
                    ))}
                </Box>
            )}
            {locationsGrouped.length > 0 && (
                <Box sx={styles.playerLocationsGridStyle}>
                    {locationsGrouped.map(({ location, characters }) => (
                        <Box key={location.uuid} sx={styles.locationGroupBox}>
                            {characters.length > 0 && (
                                <LocationCharacterRow
                                    shiftedCardAnimationStyle={styles.shiftedCardAnimation}
                                    characters={characters}
                                    newShiftedParentIds={newShiftedParentIds}
                                    isOpponent={isOpponent}
                                />
                            )}
                            <LocationDropTarget
                                location={location}
                                isOpponent={isOpponent}
                            >
                                <Box>
                                    <GameCard
                                        key={location.uuid}
                                        card={location}
                                        subcards={characters.map((character: ICardData) => character).flat()}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={location.isFading}
                                    />
                                </Box>
                            </LocationDropTarget>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default React.memo(PlayerGrid);


// Component to handle scroll tracking for location character rows
const LocationCharacterRow: React.FC<{
    shiftedCardAnimationStyle: object;
    characters: ICardDataWithFade[];
    newShiftedParentIds: Set<string>;
    isOpponent: boolean;
}> = ({ shiftedCardAnimationStyle, characters, newShiftedParentIds, isOpponent }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [hiddenLeft, setHiddenLeft] = useState(0);
    const [hiddenRight, setHiddenRight] = useState(0);

    const styles = {
        moreCharactersIndicator: {
            position: 'absolute',
            top: 'calc(-25% + 0.2rem)',
            zIndex: 15,
            pointerEvents: 'none',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            borderRadius: '0.5rem',
            padding: '0.2rem 0.4rem',
            fontWeight: 'bold',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '2rem',
            gap: '0.1rem',
        },
        moreCharactersIndicatorLeft: {
            left: '0.2rem',
        },
        moreCharactersIndicatorRight: {
            right: '0.2rem',
        },
    }

    useEffect(() => {
        const scrollElement = scrollRef.current;
        if (!scrollElement) {
            return;
        }

        const updateScrollInfo = () => {
            if (!scrollElement) return;

            const children = Array.from(scrollElement.children) as HTMLElement[];

            if (children.length === 0) {
                setHiddenLeft(0);
                setHiddenRight(0);
                return;
            }

            const containerRect = scrollElement.getBoundingClientRect();
            const containerLeft = containerRect.left;
            const containerRight = containerRect.right;

            // Count cards hidden on the left (completely or mostly outside viewport)
            let hiddenOnLeft = 0;
            for (let i = 0; i < children.length; i++) {
                const cardRect = children[i].getBoundingClientRect();
                // Card is considered hidden if its right edge is before the container's left edge
                // Use a larger threshold (50px) so indicator shows even when card is partially visible
                if (cardRect.right < containerLeft + 50) {
                    hiddenOnLeft++;
                } else {
                    break;
                }
            }

            // Count cards hidden on the right (completely or mostly outside viewport)
            let hiddenOnRight = 0;
            for (let i = children.length - 1; i >= 0; i--) {
                const cardRect = children[i].getBoundingClientRect();
                // Card is considered hidden if its left edge is after the container's right edge
                // Use a larger threshold (50px) so indicator shows even when card is partially visible
                if (cardRect.left > containerRight - 50) {
                    hiddenOnRight++;
                } else {
                    break;
                }
            }

            setHiddenLeft(hiddenOnLeft);
            setHiddenRight(hiddenOnRight);
        };

        // Use requestAnimationFrame for smoother updates
        let rafId: number;
        const handleScroll = () => {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(updateScrollInfo);
        };

        // Initial update after a small delay to ensure DOM is ready
        const timeoutId = setTimeout(() => {
            updateScrollInfo();
        }, 100);

        // Also update when characters change
        const observer = new MutationObserver(() => {
            updateScrollInfo();
        });

        if (scrollElement) {
            observer.observe(scrollElement, {
                childList: true,
                subtree: true,
            });
        }

        scrollElement.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', updateScrollInfo);

        return () => {
            clearTimeout(timeoutId);
            observer.disconnect();
            if (rafId) cancelAnimationFrame(rafId);
            scrollElement.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', updateScrollInfo);
        };
    }, [characters]);

    return (
        <>
            <Box
                ref={scrollRef}
                style={{
                    display: 'grid',
                    position: 'absolute',
                    top: '-40%',
                    left: '0',
                    right: '0',
                    zIndex: 10,
                    pointerEvents: 'none',
                    gridAutoFlow: 'column',
                    gridAutoColumns: '40%',
                    gridTemplateRows: '1fr',
                    columnGap: '0.3rem',
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    padding: '0.2rem 0',
                }}
            >
                {characters.map((card: ICardDataWithFade) => (
                    <CharacterDropTarget
                        key={card.uuid}
                        character={card}
                        isOpponent={isOpponent}
                        sx={newShiftedParentIds.has(card.uuid) ? shiftedCardAnimationStyle : { pointerEvents: 'auto' /*, marginBottom: '0.5rem'*/ }}
                    >
                        <GameCard
                            key={card.uuid}
                            card={card}
                            subcards={card.subcards}
                            cardStyle={CardStyle.InPlay}
                            isFading={card.isFading}
                        />
                    </CharacterDropTarget>
                ))}
            </Box>
            {hiddenLeft > 0 && (
                <Box sx={{ ...styles.moreCharactersIndicator, ...styles.moreCharactersIndicatorLeft }}>
                    <Box sx={{ fontSize: '1.5cqh' }}>
                        +{hiddenLeft}
                    </Box>
                    <Box sx={{ display: 'flex', gap: '0.1rem' }}>
                        <ArrowBackIcon sx={{ fontSize: '0.8rem' }} />
                    </Box>
                </Box>
            )}
            {hiddenRight > 0 && (
                <Box sx={{ ...styles.moreCharactersIndicator, ...styles.moreCharactersIndicatorRight }}>
                    <Box sx={{ fontSize: '1.5cqh' }}>
                        +{hiddenRight}
                    </Box>
                    <Box sx={{ display: 'flex', gap: '0.1rem' }}>
                        <ArrowForwardIcon sx={{ fontSize: '0.8rem' }} />
                    </Box>
                </Box>
            )}
        </>
    );
};