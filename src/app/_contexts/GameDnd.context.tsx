'use client';
import React, { createContext, useContext, useState, useCallback } from 'react';
import {
    DndContext, DragEndEvent, DragStartEvent, DragOverlay,
    MouseSensor, TouchSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import { CardActionType } from '../_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from './Game.context';

export interface IDragPayload {
    cardUuid: string;
    actionType: CardActionType;
    legalActions: CardActionType[];
    zone: string;
    imageUrl?: string;
    cardWidth?: number;
}

interface IGameDndContextType {
    activeDragPayload: IDragPayload | null;
}

const GameDndContext = createContext<IGameDndContextType>({ activeDragPayload: null });

export function useGameDnd() {
    return useContext(GameDndContext);
}

export function GameDndProvider({ children }: { children: React.ReactNode }) {
    const { sendGameMessage } = useGame();
    const [activeDragPayload, setActiveDragPayload] = useState<IDragPayload | null>(null);

    // Require 8px of movement before a drag activates — prevents clicks from firing onDragEnd
    const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 8 } });
    const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } });
    const sensors = useSensors(mouseSensor, touchSensor);

    const handleDragStart = useCallback((event: DragStartEvent) => {
        setActiveDragPayload(event.active.data.current as IDragPayload);
    }, []);

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDragPayload(null);
        if (!over) return;

        // Don't fire if the pointer never left the card's own drop zone (safety net for zero-movement release)
        if (over.id === `drop-${String(active.id)}`) return;

        const payload = active.data.current as IDragPayload;
        if (!payload) return;

        const targetCardUuid: string | undefined = over.data.current?.cardUuid;

        if (over.id === 'own-board-play-area') {
            // Dropped on the general board area — use Play if available (handles songs that also have PlayWithSing)
            const actionType = payload.legalActions.includes(CardActionType.Play)
                ? CardActionType.Play
                : payload.legalActions.includes(CardActionType.PlayWithSingTogether)
                    ? CardActionType.PlayWithSingTogether
                    : null;
            if (actionType) {
                sendGameMessage(['directAction', { sourceCardUuid: payload.cardUuid, actionType }]);
            }
        } else if (targetCardUuid) {
            // Dropped on a specific in-play card (singer or shift target)
            sendGameMessage(['directAction', {
                sourceCardUuid: payload.cardUuid,
                actionType: payload.actionType,
                targetCardUuids: [targetCardUuid],
            }]);
        }
    }, [sendGameMessage]);

    return (
        <GameDndContext.Provider value={{ activeDragPayload }}>
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                {children}
                <DragOverlay dropAnimation={null}>
                    {activeDragPayload?.imageUrl ? (
                        <img
                            src={activeDragPayload.imageUrl}
                            alt=""
                            style={{
                                width: activeDragPayload.cardWidth ?? 80,
                                borderRadius: 8,
                                opacity: 0.9,
                                pointerEvents: 'none',
                                transform: 'rotate(2deg)',
                                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                            }}
                        />
                    ) : null}
                </DragOverlay>
            </DndContext>
        </GameDndContext.Provider>
    );
}
