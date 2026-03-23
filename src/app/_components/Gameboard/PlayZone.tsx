'use client';

import React, { useRef, useEffect } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { keyframes } from '@mui/system';
import { useDrop, useDragLayer } from 'react-dnd';
import { useDragArrow } from '@/app/_contexts/DragArrow.context';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY, type DropActionType } from '@/app/_contexts/DropHighlight.context';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { CardStyle, CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardDataWithFade, LocationGroup } from './_subcomponents/useHandleCards';
import { useGame } from '@/app/_contexts/Game.context';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

interface PlayZoneProps {
    /** When true, uses opponent field styling; when false, player field. */
    isOpponent?: boolean;
    /** Characters in play (no parent location). */
    characters?: ICardDataWithFade[];
    /** Locations in play (standalone, no characters on them). */
    locations?: ICardDataWithFade[];
    /** Location groups (location + characters on it) for grouped rendering. */
    locationsGrouped?: LocationGroup[];
    /** Set of card uuids that should play the "just shifted" animation. */
    newShiftedParentIds?: Set<string>;
    sx?: object;
}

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

interface LocationDropTargetProps {
    location: ICardDataWithFade;
    isOpponent: boolean;
    children: React.ReactNode;
    sx?: object;
}

const LocationDropTarget: React.FC<LocationDropTargetProps> = ({ location, isOpponent, children, sx }) => {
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
        const show = isOver && canDrop && isOpponent;
        if (show && elementRef.current) {
            // Defer set so it runs after clears from other targets (avoids race)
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

    const mergeRefs = (el: HTMLDivElement | null) => {
        if (typeof dropRef === 'function') dropRef(el);
        else if (dropRef && typeof dropRef === 'object') (dropRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        elementRef.current = el;
    };

    return (
        <Box
            ref={mergeRefs}
            sx={combinedSx}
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
        const show = isOver && canDrop && isOpponent;
        if (show && elementRef.current) {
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

function PlayZone({
    isOpponent = false,
    characters = [],
    locations = [],
    locationsGrouped = [],
    newShiftedParentIds = new Set(),
    sx = {},
}: PlayZoneProps) {
    const theme = useTheme();
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const dropHighlight = useDropHighlight();
    const playzoneId = `playzone-${isOpponent ? 'opponent' : 'player'}`;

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
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.PLAYZONE, playzoneId, 'play');
            return () => dropHighlight.releaseHighlight(playzoneId);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(playzoneId);
    }, [isOver, canDrop, dropHighlight, playzoneId]);

    const showDropHighlight =
        isOver &&
        canDrop &&
        (!dropHighlight || dropHighlight.shouldShowHighlight(playzoneId));

    const styles = {
        fieldRow: {
            height: '100%',
            minHeight: 0,
            borderRadius: '0.5rem',
            // padding: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
        cardsFlex: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
            alignContent: 'flex-start',
            alignItems: 'flex-start',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            minWidth: 0, // consente al contenitore di restringersi e al flex di andare a capo
            overflow: 'auto',
            padding: '0.25rem',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        cardItem: {
            flex: '0 1 80px',
            minWidth: 62,
            maxWidth: 80,
            [theme.breakpoints.up('sm')]: { flexBasis: 92, minWidth: 72, maxWidth: 92 },
            [theme.breakpoints.up('md')]: { flexBasis: 102, minWidth: 82, maxWidth: 102 },
            [theme.breakpoints.up('lg')]: { flexBasis: 120, minWidth: 98, maxWidth: 120 },
            [theme.breakpoints.up('xl')]: { flexBasis: 138, minWidth: 112, maxWidth: 138 },
            [theme.breakpoints.up('xxl')]: { flexBasis: 152, minWidth: 124, maxWidth: 152 },
            [theme.breakpoints.up('xxxl')]: { flexBasis: 172, minWidth: 140, maxWidth: 172 },
        },
        /** Location in cardsFlex: larghezza = 2 character */
        locationCardItem: {
            flex: '0 1 160px',
            minWidth: 124,
            maxWidth: 160,
            [theme.breakpoints.up('sm')]: { flexBasis: 184, minWidth: 144, maxWidth: 184 },
            [theme.breakpoints.up('md')]: { flexBasis: 204, minWidth: 164, maxWidth: 204 },
            [theme.breakpoints.up('lg')]: { flexBasis: 240, minWidth: 196, maxWidth: 240 },
            [theme.breakpoints.up('xl')]: { flexBasis: 276, minWidth: 224, maxWidth: 276 },
            [theme.breakpoints.up('xxl')]: { flexBasis: 304, minWidth: 248, maxWidth: 304 },
            [theme.breakpoints.up('xxxl')]: { flexBasis: 344, minWidth: 280, maxWidth: 344 },
        },
        locationsColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
            alignSelf: 'stretch',
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '0.25rem',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            flex: '0 0 auto',
            width: 'auto',
            [theme.breakpoints.up('sm')]: { width: 144 },
            [theme.breakpoints.up('md')]: { width: 164 },
            [theme.breakpoints.up('lg')]: { width: 196 },
            [theme.breakpoints.up('xl')]: { width: 224 },
            [theme.breakpoints.up('xxl')]: { width: 248 },
            [theme.breakpoints.up('xxxl')]: { width: 280 },
        },
        locationItem: {
            width: '100%',
            minWidth: 0,
        },
        charactersFlex: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
            alignContent: 'flex-start',
            alignItems: 'flex-start',
            flex: 1,
            minWidth: 0,
            overflow: 'auto',
            padding: '0.2rem',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        innerRow: {
            display: 'flex',
            flex: 1,
            minHeight: 0,
            minWidth: 0, // consente alla riga di restringersi così charactersFlex può andare a capo
            gap: '0.35rem',
            width: '100%',
            height: '100%',
        },
        shiftedCardAnimation: {
            animation: `${dropCardAnimation} 1s ease forwards`,
            borderRadius: '0.5rem',
        },
    };

    const hasGroupedLocations = locationsGrouped.length > 0;
    const hasCards =
        characters.length > 0 ||
        locations.length > 0 ||
        hasGroupedLocations;

    // Effective play count: location = 2, character = 1. When < 5, use larger cards.
    const effectiveCount =
        locations.length * 2 +
        characters.length +
        locationsGrouped.reduce(
            (acc, { characters: locChars }) => acc + 2 + locChars.length,
            0
        );
    const useSpaciousCards = hasCards && effectiveCount < 5;

    const spaciousCardItem = useSpaciousCards
        ? {
              flex: '0 1 96px',
              minWidth: 74,
              maxWidth: 96,
              [theme.breakpoints.up('sm')]: { flexBasis: 110, minWidth: 86, maxWidth: 110 },
              [theme.breakpoints.up('md')]: { flexBasis: 122, minWidth: 98, maxWidth: 122 },
              [theme.breakpoints.up('lg')]: { flexBasis: 144, minWidth: 118, maxWidth: 144 },
              [theme.breakpoints.up('xl')]: { flexBasis: 166, minWidth: 134, maxWidth: 166 },
              [theme.breakpoints.up('xxl')]: { flexBasis: 182, minWidth: 148, maxWidth: 182 },
              [theme.breakpoints.up('xxxl')]: { flexBasis: 206, minWidth: 168, maxWidth: 206 },
          }
        : null;
    const spaciousLocationCardItem = useSpaciousCards
        ? {
              flex: '0 1 192px',
              minWidth: 148,
              maxWidth: 192,
              [theme.breakpoints.up('sm')]: { flexBasis: 220, minWidth: 172, maxWidth: 220 },
              [theme.breakpoints.up('md')]: { flexBasis: 244, minWidth: 196, maxWidth: 244 },
              [theme.breakpoints.up('lg')]: { flexBasis: 288, minWidth: 236, maxWidth: 288 },
              [theme.breakpoints.up('xl')]: { flexBasis: 332, minWidth: 268, maxWidth: 332 },
              [theme.breakpoints.up('xxl')]: { flexBasis: 364, minWidth: 296, maxWidth: 364 },
              [theme.breakpoints.up('xxxl')]: { flexBasis: 412, minWidth: 336, maxWidth: 412 },
          }
        : null;

    const renderCharacterCard = (card: ICardDataWithFade) => (
        <CharacterDropTarget
            key={card.uuid}
            character={card}
            isOpponent={isOpponent}
            sx={[
                spaciousCardItem ?? styles.cardItem,
                newShiftedParentIds.has(card.uuid)
                    ? styles.shiftedCardAnimation
                    : { borderRadius: '0.5rem' },
            ]}
        >
            <GameCard
                card={card}
                subcards={card.subcards}
                cardStyle={CardStyle.InPlay}
                isFading={card.isFading}
            />
        </CharacterDropTarget>
    );

    const renderLocationCard = (card: ICardDataWithFade) => (
        <LocationDropTarget
            key={card.uuid}
            location={card}
            isOpponent={isOpponent}
            sx={[
                spaciousLocationCardItem ?? styles.locationCardItem,
                newShiftedParentIds.has(card.uuid)
                    ? styles.shiftedCardAnimation
                    : { borderRadius: '0.5rem' },
            ]}
        >
            <GameCard
                card={card}
                subcards={card.subcards}
                cardStyle={CardStyle.InPlay}
                isFading={card.isFading}
            />
        </LocationDropTarget>
    );

    const renderLocationGroupCard = (card: ICardDataWithFade, locChars: ICardDataWithFade[]) => (
        <Box
            sx={{
                border: '2px dotted rgba(255, 255, 255, 0.8)',
                borderRadius: '0.5rem',
                padding: '0.2rem',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: '0.3rem',
                alignItems: 'flex-start',
            }}
        >
            <LocationDropTarget
                location={card}
                isOpponent={isOpponent}
                sx={[
                    spaciousLocationCardItem ?? styles.locationCardItem,
                    newShiftedParentIds.has(card.uuid)
                        ? styles.shiftedCardAnimation
                        : { borderRadius: '0.5rem' },
                ]}
            >
                <GameCard
                    card={card}
                    subcards={card.subcards}
                    cardStyle={CardStyle.InPlay}
                    isFading={card.isFading}
                />
            </LocationDropTarget>
            {locChars.map((c) => renderCharacterCard(c))}
        </Box>
    );

    // if (hasGroupedLocations) {
    //     return (
    //         <Box sx={{ ...styles.fieldRow, ...fieldStyle, ...sx }}>
    //             <Box sx={styles.innerRow}>
    //                 <Box sx={styles.locationsColumn}>
    //                     {locationsGrouped.map(({ location, characters: locChars }) => (
    //                         <Box key={location.uuid}>
    //                             <GameCard
    //                                 card={location}
    //                                 subcards={locChars as import('@/app/_components/_sharedcomponents/Cards/CardTypes').ICardData[]}
    //                                 cardStyle={CardStyle.InPlay}
    //                                 isFading={location.isFading}
    //                             />
    //                         </Box>
    //                     ))}
    //                 </Box>
    //                 <Box sx={styles.charactersFlex}>
    //                     {locations.map((card) => renderLocationCard(card))}
    //                     {characters.map((card) => renderCard(card))}
    //                 </Box>
    //             </Box>
    //         </Box>
    //     );
    // }

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.fieldRow,
                sx,
                showDropHighlight && {
                    outline: '2px solid var(--selection-green)',
                    outlineOffset: '2px',
                    borderRadius: '0.5rem',
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                },
            ]}
        > {!hasCards ? (
            <Typography sx={styles.zonePlaceholder}>No cards in play</Typography>
        ) : (
            <Box sx={styles.cardsFlex}>
                {/* {locationsGrouped.map(({ location, characters: locChars }) => (
                    <Box key={location.uuid}>
                        <GameCard
                            card={location}
                            subcards={locChars as import('@/app/_components/_sharedcomponents/Cards/CardTypes').ICardData[]}
                            cardStyle={CardStyle.InPlay}
                            isFading={location.isFading}
                        />
                    </Box>
                ))} */}
                {locationsGrouped.map(({ location, characters }) => (
                    <React.Fragment key={location.uuid}>
                        {renderLocationGroupCard(location, characters)}
                    </React.Fragment>
                ))}
                {locations.map((card) => renderLocationCard(card))}
                {characters.map((card) => renderCharacterCard(card))}
            </Box>
        )}
        </Box>
    );
}

export default React.memo(PlayZone);
