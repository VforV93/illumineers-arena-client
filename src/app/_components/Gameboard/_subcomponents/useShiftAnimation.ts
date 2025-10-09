import React from 'react';
import { ICardData } from '../../_sharedcomponents/Cards/CardTypes';

type UseShiftAnimationArgs = {
    playerShiftedCards: ICardData[] | undefined;
    opponentShiftedCards: ICardData[] | undefined;
    durationMs?: number;
};

type UseShiftAnimationResult = {
    newShiftedParentIds: Set<string>;
};

/**
 * Detects newly added shifted cards and temporarily flags their parent ids
 * to drive a highlight/animation on the receiver card.
 */
export default function useShiftAnimation({
    playerShiftedCards,
    opponentShiftedCards,
    durationMs = 1000,
}: UseShiftAnimationArgs): UseShiftAnimationResult {
    const [newShiftedParentIds, setNewShiftedParentIds] = React.useState<Set<string>>(new Set());

    const prevPlayerShiftedRef = React.useRef<Map<string, ICardData>>(new Map());
    const prevOpponentShiftedRef = React.useRef<Map<string, ICardData>>(new Map());

    React.useEffect(() => {
        const prevPlayerMap = prevPlayerShiftedRef.current;
        const prevOpponentMap = prevOpponentShiftedRef.current;

        const currentPlayerMap = new Map<string, ICardData>();
        const currentOpponentMap = new Map<string, ICardData>();

        (playerShiftedCards ?? []).forEach((card) => {
            if (!card?.uuid) return;
            currentPlayerMap.set(card.uuid, card);
        });
        (opponentShiftedCards ?? []).forEach((card) => {
            if (!card?.uuid) return;
            currentOpponentMap.set(card.uuid, card);
        });

        const newlyAdded: ICardData[] = [];

        currentPlayerMap.forEach((card, id) => {
            if (!prevPlayerMap.has(id)) newlyAdded.push(card);
        });
        currentOpponentMap.forEach((card, id) => {
            if (!prevOpponentMap.has(id)) newlyAdded.push(card);
        });

        if (newlyAdded.length > 0) {
            // Add parent ids for animation
            setNewShiftedParentIds((prev) => {
                const next = new Set(prev);
                newlyAdded.forEach((card) => {
                    if (card.parentCardId) next.add(card.parentCardId);
                });
                return next;
            });

            const timeout = window.setTimeout(() => {
                setNewShiftedParentIds((prev) => {
                    const next = new Set(prev);
                    newlyAdded.forEach((card) => {
                        if (card.parentCardId) next.delete(card.parentCardId);
                    });
                    return next;
                });
            }, durationMs);

            return () => window.clearTimeout(timeout);
        }

        // Update previous snapshots
        prevPlayerShiftedRef.current = currentPlayerMap;
        prevOpponentShiftedRef.current = currentOpponentMap;
    }, [playerShiftedCards, opponentShiftedCards, durationMs]);

    // Keep snapshots in sync even when no new cards were detected in the branch above
    React.useEffect(() => {
        const currentPlayerMap = new Map<string, ICardData>();
        const currentOpponentMap = new Map<string, ICardData>();

        (playerShiftedCards ?? []).forEach((card) => {
            if (!card?.uuid) return;
            currentPlayerMap.set(card.uuid, card);
        });
        (opponentShiftedCards ?? []).forEach((card) => {
            if (!card?.uuid) return;
            currentOpponentMap.set(card.uuid, card);
        });

        prevPlayerShiftedRef.current = currentPlayerMap;
        prevOpponentShiftedRef.current = currentOpponentMap;
    }, [playerShiftedCards, opponentShiftedCards]);

    return { newShiftedParentIds };
}



