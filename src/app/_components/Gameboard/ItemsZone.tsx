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
import { DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN } from '@/app/_contexts/dropHighlightStyles';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

const ITEMS_ZONE_ID = 'items-zone-player';

/** Aspect ratio for item cards in play (matches GameCard InPlay style). */
const ITEM_CARD_ASPECT_RATIO = '367 / 376';

/** Reference widths (px) per breakpoint — used only for min row height when parent height is indefinite. */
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
    /** Reserved for layout variants; both use the same horizontal row + scroll behavior. */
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
    variant: _variant = 'zone',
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
            boxSizing: 'border-box',
            width: '100%',
            height: '100%',
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
            minHeight: 0,
            border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        /** Single row, full-height cards; horizontal scroll when overflow. */
        itemsZoneScrollRow: {
            flexDirection: 'row' as const,
            flexWrap: 'nowrap' as const,
            alignItems: 'stretch',
            justifyContent: 'flex-start',
            overflowX: 'auto' as const,
            overflowY: 'hidden' as const,
            WebkitOverflowScrolling: 'touch' as const,
            padding: '0.2rem',
            gap: '0.3rem',
            minHeight: `calc(${CARD_DIMENSIONS.xs.width}px * 376 / 367)`,
            [theme.breakpoints.up('sm')]: {
                minHeight: `calc(${CARD_DIMENSIONS.sm.width}px * 376 / 367)`,
            },
            [theme.breakpoints.up('md')]: {
                minHeight: `calc(${CARD_DIMENSIONS.md.width}px * 376 / 367)`,
            },
            [theme.breakpoints.up('lg')]: {
                minHeight: `calc(${CARD_DIMENSIONS.lg.width}px * 376 / 367)`,
            },
            [theme.breakpoints.up('xl')]: {
                minHeight: `calc(${CARD_DIMENSIONS.xl.width}px * 376 / 367)`,
            },
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
        cardItem: {
            height: '100%',
            maxHeight: '100%',
            flexShrink: 0,
            alignSelf: 'stretch',
            aspectRatio: ITEM_CARD_ASPECT_RATIO,
            width: 'auto',
            display: 'flex',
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
                        boxShadow: DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN,
                    },
                ]}
            >
                <Typography sx={styles.zonePlaceholder}>Items</Typography>
            </Box>
        );
    }

    const layoutStyle = styles.itemsZoneScrollRow;

    return (
        <Box
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            sx={[
                styles.itemsZone,
                layoutStyle,
                sx,
                showDropHighlight && {
                    border: '2px solid var(--selection-green)',
                    boxShadow: DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN,
                },
            ]}
        >
            {items.map(renderItemCard)}
        </Box>
    );
}

export default React.memo(ItemsZone);
