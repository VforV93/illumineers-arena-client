'use client';

import React, { useEffect } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { keyframes } from '@mui/system';
import { useDrop } from 'react-dnd';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { CardStyle, CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardDataWithFade } from './_subcomponents/useHandleCards';
import { useGame } from '@/app/_contexts/Game.context';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

const ITEMS_ZONE_ID = 'items-zone-player';

/** Aspect ratio for item cards in play (matches GameCard InPlay style). */
const ITEM_CARD_ASPECT_RATIO = '367 / 376';

/** Card dimensions (width in px) per breakpoint – kept small to avoid vertical scrollbar. */
const CARD_DIMENSIONS = {
    xs: { width: 55 },
    sm: { width: 62 },
    md: { width: 72 },
    lg: { width: 72 },
    xl: { width: 96 },
} as const;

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

export interface ItemsZoneProps {
    /** Item cards in play. */
    items?: ICardDataWithFade[];
    /** Set of card uuids that should play the "just shifted" animation. */
    newShiftedParentIds?: Set<string>;
    /** 'strip' = column layout (e.g. inside play field); 'zone' = tray box (flex wrap). */
    variant?: 'strip' | 'zone';
    /** When true, render only card nodes (no wrapper) so parent flex can wrap with other content. */
    renderInline?: boolean;
    /** When true, this is the opponent's zone (no drop target). */
    isOpponent?: boolean;
    sx?: object;
}

function ItemsZone({
    items = [],
    newShiftedParentIds = new Set(),
    variant = 'zone',
    renderInline = false,
    isOpponent = false,
    sx = {},
}: ItemsZoneProps) {
    const theme = useTheme();
    const { connectedPlayer, sendGameMessage, gameState } = useGame();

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

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropPlay,
        drop: (item: { card: ICardData }) => {
            if (!canDropPlay(item)) return;
            sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'play' }]);
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    const dropHighlight = useDropHighlight();
    useEffect(() => {
        if (isOver && canDrop && !isOpponent && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.OTHER, ITEMS_ZONE_ID, 'play');
            return () => dropHighlight.releaseHighlight(ITEMS_ZONE_ID);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(ITEMS_ZONE_ID);
    }, [isOver, canDrop, isOpponent, dropHighlight]);

    const showDropHighlight = !isOpponent && isOver && canDrop;

    const styles = {
        itemsZone: {
            height: '100%',
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
            border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        itemsZoneStrip: {
            flexDirection: 'column' as const,
            alignSelf: 'stretch',
            overflowY: 'auto' as const,
            padding: '0.2rem',
            gap: '0.3rem',
        },
        itemsZoneWrap: {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            alignContent: 'flex-start',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            padding: '0.2rem',
            gap: '0.3rem',
            overflow: 'auto' as const,
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
        cardItem: {
            flex: `0 0 ${CARD_DIMENSIONS.xs.width}px`,
            width: CARD_DIMENSIONS.xs.width,
            aspectRatio: ITEM_CARD_ASPECT_RATIO,
            minWidth: 0,
            [theme.breakpoints.up('sm')]: {
                flex: `0 0 ${CARD_DIMENSIONS.sm.width}px`,
                width: CARD_DIMENSIONS.sm.width,
            },
            [theme.breakpoints.up('md')]: {
                flex: `0 0 ${CARD_DIMENSIONS.md.width}px`,
                width: CARD_DIMENSIONS.md.width,
            },
            [theme.breakpoints.up('lg')]: {
                flex: `0 0 ${CARD_DIMENSIONS.lg.width}px`,
                width: CARD_DIMENSIONS.lg.width,
            },
            [theme.breakpoints.up('xl')]: {
                flex: `0 0 ${CARD_DIMENSIONS.xl.width}px`,
                width: CARD_DIMENSIONS.xl.width,
            },
        },
        shiftedCardAnimation: {
            animation: `${dropCardAnimation} 1s ease forwards`,
            borderRadius: '0.5rem',
        },
    };

    const renderItemCard = (card: ICardDataWithFade) => (
        <Box
            key={card.uuid}
            sx={[
                styles.cardItem,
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
        </Box>
    );

    if (renderInline) {
        return <>{items.map(renderItemCard)}</>;
    }

    if (items.length === 0) {
        return (
            <Box
                ref={dropRef as unknown as React.Ref<HTMLDivElement>}
                sx={[
                    styles.itemsZone,
                    sx,
                    showDropHighlight && {
                        border: '2px solid var(--selection-green)',
                        boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                    },
                ]}
            >
                <Typography sx={styles.zonePlaceholder}>Items</Typography>
            </Box>
        );
    }

    const layoutStyle = variant === 'strip' ? styles.itemsZoneStrip : styles.itemsZoneWrap;

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.itemsZone,
                layoutStyle,
                sx,
                showDropHighlight && {
                    border: '2px solid var(--selection-green)',
                    boxShadow: '0 0 12px rgba(114, 249, 121, 0.4)',
                },
            ]}
        >
            {items.map(renderItemCard)}
        </Box>
    );
}

export default React.memo(ItemsZone);
