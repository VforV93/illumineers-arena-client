import React from 'react';
import { ICardData } from '../../_sharedcomponents/Cards/CardTypes';

type UseFadingLayerArgs = {
    currentCards: ICardData[] | undefined;
    shouldFade?: (removedCard: ICardData) => boolean;
    fadeDurationMs?: number;
};

type UseFadingLayerResult = {
    fadingCards: Map<string, CardWithFade>;
};

export type CardWithFade = {
    card: ICardData;
    position: number;
};

/**
 * Tracks elements removed between renders and exposes a map of cards that
 * should remain rendered for a short time to allow a fade-out animation.
 */
export default function useFadingLayer({
    currentCards,
    shouldFade,
    fadeDurationMs = 500,
}: UseFadingLayerArgs): UseFadingLayerResult {
    const [fadingCards, setFadingCards] = React.useState<Map<string, CardWithFade>>(new Map());
    const prevCardsRef = React.useRef<Map<string, CardWithFade>>(new Map());
    const timeoutRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        const currentMap = new Map<string, CardWithFade>();
        const currentIds = new Set<string>();

        (currentCards ?? []).forEach((card, index) => {
            if (!card?.uuid) return;
            currentIds.add(card.uuid);
            currentMap.set(card.uuid, { card: card, position: index });
        });

        const prevMap = prevCardsRef.current;
        const removedIds: string[] = [];
        prevMap.forEach((_card, id) => {
            if (!currentIds.has(id)) removedIds.push(id);
        });

        if (removedIds.length > 0) {
            setFadingCards((prev) => {
                const next = new Map(prev);
                removedIds.forEach((id) => {
                    const removedCard = prevMap.get(id);
                    if (!removedCard) return;
                    if (!shouldFade || shouldFade(removedCard.card)) {
                        next.set(id, removedCard);
                    }
                });
                return next;
            });

            // Clear any existing timeout
            if (timeoutRef.current) {
                window.clearTimeout(timeoutRef.current);
            }

            // Schedule cleanup for these ids
            timeoutRef.current = window.setTimeout(() => {
                setFadingCards((prev) => {
                    const next = new Map(prev);
                    removedIds.forEach((id) => next.delete(id));
                    return next;
                });
                timeoutRef.current = null;
            }, fadeDurationMs);
        }

        // Update previous snapshot
        prevCardsRef.current = currentMap;
    }, [currentCards, shouldFade, fadeDurationMs]);

    // Cleanup timeout on unmount
    React.useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    console.log('fadingCards', fadingCards);

    return { fadingCards };
}



