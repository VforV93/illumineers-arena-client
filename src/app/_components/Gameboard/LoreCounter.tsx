'use client';

import React, { useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { useDrop } from 'react-dnd';
import { CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN } from '@/app/_contexts/dropHighlightStyles';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';
import styles from './LoreCounter.module.css';

const LORE_COUNTER_ID = 'lore-counter-player';

interface AnimationItem {
    id: number;
    value: number;
    type: 'increment' | 'decrement';
}

interface LoreCounterProps {
    count: number;
    isCompact?: boolean;
    /** When true, this is the opponent's lore counter (no drop target). */
    isOpponent?: boolean;
}

export default function LoreCounter({ count, isCompact = false, isOpponent = false }: LoreCounterProps) {
    const [prevCount, setPrevCount] = useState(count);
    const [animations, setAnimations] = useState<AnimationItem[]>([]);
    const animationIdRef = useRef(0);
    const { connectedPlayer, sendGameMessage, gameState } = useGame();
    const dropHighlight = useDropHighlight();

    const canDropQuest = (item: { card: ICardData }) => {
        if (isOpponent) return false;
        const c = item.card;
        return (
            hasLegalAction(c, CardActionType.Quest) &&
            (c.zone === 'character' || c.zone === 'location') &&
            !!c.questValue &&
            c.selectable &&
            c.controllerId === connectedPlayer &&
            gameState?.players[connectedPlayer]?.promptState?.promptType === 'actionWindow'
        );
    };

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: GAME_CARD_DRAG_TYPE,
        canDrop: canDropQuest,
        drop: (item: { card: ICardData }) => {
            if (!canDropQuest(item)) return;
            sendGameMessage(['directAction', { sourceCardUuid: item.card.uuid, actionType: 'quest' }]);
        },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() }),
    });

    useEffect(() => {
        if (isOver && canDrop && !isOpponent && dropHighlight) {
            dropHighlight.claimHighlight(DROP_HIGHLIGHT_PRIORITY.OTHER, LORE_COUNTER_ID, 'quest');
            return () => dropHighlight.releaseHighlight(LORE_COUNTER_ID);
        }
        if (dropHighlight) dropHighlight.releaseHighlight(LORE_COUNTER_ID);
    }, [isOver, canDrop, isOpponent, dropHighlight]);

    const showDropHighlight = !isOpponent && isOver && canDrop;

    useEffect(() => {
        if (count !== prevCount) {
            const change = count - prevCount;
            const animationType = change > 0 ? 'increment' : 'decrement';
            const newAnimation: AnimationItem = {
                id: animationIdRef.current++,
                value: change,
                type: animationType
            };

            setAnimations(prev => [...prev, newAnimation]);

            setTimeout(() => {
                setAnimations(prev => prev.filter(anim => anim.id !== newAnimation.id));
            }, 1500);
        }
        setPrevCount(count);
    }, [count, prevCount]);

    const face = (
        <>
            <div className={clsx(styles.count, isCompact && styles.countCompact)}>{count}</div>
            <div className={styles.animations}>
                {animations.map((animation) => (
                    <div
                        key={animation.id}
                        className={clsx(
                            styles.change,
                            isCompact && styles.changeCompact,
                            animation.type === 'increment' ? styles.changeIncrement : styles.changeDecrement
                        )}
                    >
                        {animation.value > 0 ? `+${animation.value}` : animation.value}
                    </div>
                ))}
            </div>
        </>
    );

    return (
        <div
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            className={clsx(styles.loreCounter, isCompact && styles.loreCounterCompact)}
            style={showDropHighlight ? { boxShadow: DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN } : undefined}
        >
            {face}
        </div>
    );
}
