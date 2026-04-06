'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { CardActionType } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { useDropHighlight, DROP_HIGHLIGHT_PRIORITY } from '@/app/_contexts/DropHighlight.context';
import { DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN } from '@/app/_contexts/dropHighlightStyles';
import { GAME_CARD_DRAG_TYPE } from '@/app/_constants/constants';
import { hasLegalAction } from '../_sharedcomponents/Cards/cardUtils';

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

    return (
        <>
            <div
                ref={dropRef as unknown as React.Ref<HTMLDivElement>}
                className={[
                    'lore-counter',
                    isCompact ? 'lore-counter--compact' : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={
                    showDropHighlight ? { boxShadow: DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN } : undefined
                }
            >
                <div
                    className={[
                        'lore-counter__count',
                        isCompact ? 'lore-counter__count--compact' : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    {count}
                </div>
                <div className="lore-counter__animations">
                    {animations.map((animation) => (
                        <div
                            key={animation.id}
                            className={[
                                'lore-counter__change',
                                isCompact ? 'lore-counter__change--compact' : '',
                                animation.type === 'increment'
                                    ? 'lore-counter__change--increment'
                                    : 'lore-counter__change--decrement',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            {animation.value > 0 ? `+${animation.value}` : animation.value}
                        </div>
                    ))}
                </div>
            </div>
            <style jsx>{`
                .lore-counter {
                    flex-shrink: 0;
                    border-radius: 0.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    background: url('lorcana/game/Lore.svg');
                    background-position: center;
                    background-size: contain;
                    background-repeat: no-repeat;
                    aspect-ratio: 18 / 25;
                    --d: 400px;
                    --angle: 45deg;
                    container-type: size;
                }

                .lore-counter--compact {
                    width: 2.8rem;
                    height: 2.8rem;
                    aspect-ratio: 1 / 1;
                    background-position: 50% 52%;
                }

                .lore-counter::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: repeating-linear-gradient(
                        var(--angle),
                        #ff0000,
                        #ff8000,
                        #ffff00,
                        #80ff00,
                        #00ff00,
                        #00ff80,
                        #00ffff,
                        #0080ff,
                        #0000ff,
                        #8000ff,
                        #ff00ff,
                        #ff0080,
                        #ff0000,
                        #ff8000,
                        #ffff00,
                        #80ff00,
                        #00ff00,
                        #00ff80,
                        #00ffff,
                        #0080ff,
                        #0000ff,
                        #8000ff,
                        #ff00ff,
                        #ff0080 var(--d)
                    );
                    background-size: calc(var(--d) / sin(var(--angle))) 100%;
                    animation: lore-counter-holographic 10s linear infinite reverse;
                    mix-blend-mode: lighten;
                    opacity: 0.5;
                    border-radius: inherit;
                    z-index: 1;
                    mask-image: url('lorcana/game/Lore.svg');
                    mask-size: contain;
                    mask-repeat: no-repeat;
                    mask-position: center;
                    -webkit-mask-image: url('lorcana/game/Lore.svg');
                    -webkit-mask-size: contain;
                    -webkit-mask-repeat: no-repeat;
                    -webkit-mask-position: center;
                }

                .lore-counter__count {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    line-height: 1;
                    font-size: 65cqw;
                    font-weight: bold;
                    color: #ffffff;
                    text-shadow: 0 0 8px rgba(0, 0, 0, 0.6);
                    -webkit-text-stroke: 0.06em rgba(0, 0, 0, 0.35);
                    paint-order: stroke fill;
                    z-index: 2;
                    position: relative;
                    top: 8cqw;
                }

                .lore-counter__count--compact {
                    font-size: 2.3rem;
                    -webkit-text-stroke: 0.06em rgba(0, 0, 0, 0.35);
                    top: 0;
                }

                .lore-counter__animations {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    pointer-events: none;
                    z-index: 3;
                }

                .lore-counter__change {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    font-size: 2rem;
                    font-weight: bold;
                    opacity: 0;
                    pointer-events: none;
                    transform: translate(-50%, -50%);
                    animation: lore-counter-float-up 1.5s ease-out forwards;
                }

                .lore-counter__change--compact {
                    font-size: 1.2rem;
                }

                .lore-counter__change--increment {
                    color: lime;
                    text-shadow: 0 0 8px rgba(0, 255, 0, 0.6);
                }

                .lore-counter__change--decrement {
                    color: red;
                    text-shadow: 0 0 8px rgba(255, 0, 0, 0.6);
                }

                @keyframes lore-counter-float-up {
                    0% {
                        opacity: 1;
                        transform: translate(-50%, -50%) scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(-50%, calc(-50% - 50px)) scale(1.2);
                    }
                }

                @keyframes lore-counter-holographic {
                    0% {
                        background-position: calc(var(--d) / sin(var(--angle))) 0;
                    }
                    100% {
                        background-position: 0 0;
                    }
                }
            `}</style>
        </>
    );
}
