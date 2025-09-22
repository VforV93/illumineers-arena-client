import { useMemo } from 'react';
import { ICardData, IGameState } from '../../_sharedcomponents/Cards/CardTypes';
import useFadingLayer from './useFadingLayer';
import useShiftAnimation from './useShiftAnimation';

export interface ICardDataWithFade extends ICardData {
    isFading?: boolean;
}

export type LocationGroup = {
    characters: ICardDataWithFade[];
    location: ICardDataWithFade;
};

type UseHandleCardsResult = {
    displayPlayerCharacters: ICardDataWithFade[];
    displayPlayerItems: ICardDataWithFade[];
    displayPlayerLocations: ICardDataWithFade[];
    displayOpponentCharacters: ICardDataWithFade[];
    displayOpponentItems: ICardDataWithFade[];
    displayOpponentLocations: ICardDataWithFade[];
    playerLocationsGrouped: LocationGroup[];
    opponentLocationsGrouped: LocationGroup[];
    newShiftedParentIds: Set<string>;
};

const CHARACTER_ARENA = 'character';
const ITEM_ARENA = 'item';
const LOCATION_ARENA = 'location';

export default function useHandleCards({ gameState, connectedPlayer, opponentPlayer }: { gameState: IGameState, connectedPlayer: string, opponentPlayer: string }): UseHandleCardsResult {
    const playerCharactersCards = useMemo(() => gameState?.players[connectedPlayer].cardPiles[CHARACTER_ARENA] ?? [], [gameState, connectedPlayer]) ;
    const playerItemsCards = useMemo(() => gameState?.players[connectedPlayer].cardPiles[ITEM_ARENA] ?? [], [gameState, connectedPlayer]);
    const playerLocationsCards = useMemo(() => gameState?.players[connectedPlayer].cardPiles[LOCATION_ARENA] ?? [], [gameState, connectedPlayer]);
    const opponentCharactersCards = useMemo(() => gameState?.players[opponentPlayer].cardPiles[CHARACTER_ARENA] ?? [], [gameState, opponentPlayer]);
    const opponentItemsCards = useMemo(() => gameState?.players[opponentPlayer].cardPiles[ITEM_ARENA] ?? [], [gameState, opponentPlayer]);
    const opponentLocationsCards = useMemo(() => gameState?.players[opponentPlayer].cardPiles[LOCATION_ARENA] ?? [], [gameState, opponentPlayer]);

    const playerShiftedCards = useMemo(() => gameState?.players[connectedPlayer].cardPiles['shift'] ?? [], [gameState, connectedPlayer]);
    const opponentShiftedCards = useMemo(() => gameState?.players[opponentPlayer].cardPiles['shift'] ?? [], [gameState, opponentPlayer]);

    const { newShiftedParentIds } = useShiftAnimation({
        playerShiftedCards,
        opponentShiftedCards,
        durationMs: 1000,
    });

    const allDiscardedCards = [
        ...(gameState?.players[connectedPlayer].cardPiles['discard'] ?? []),
        ...(gameState?.players[opponentPlayer].cardPiles['discard'] ?? []),
    ];

    const attachShiftedCards = (
        cards: ICardData[],
        shiftedCards: ICardData[]
    ): ICardData[] => {
        const shiftedMapping: Record<string, ICardData[]> = {};
        shiftedCards.forEach((card) => {
            if (card.parentCardId) {
                if (!shiftedMapping[card.parentCardId]) {
                    shiftedMapping[card.parentCardId] = [];
                }
                shiftedMapping[card.parentCardId].push(card);
            }
        });
        return (cards ?? []).map((card) => ({
            ...card,
            shiftedCards: card.uuid ? shiftedMapping[card.uuid] ?? [] : [],
        }));
    };

    const groupLocations = (locations: ICardDataWithFade[], characters: ICardDataWithFade[]): LocationGroup[] => {
        return (locations ?? [])
            .filter((location) => (location.charactersInIds ?? []).length !== 0)
            .map((location) => ({
                characters: (characters ?? []).filter((character) => !!character.parentLocationId && character.parentLocationId === location.uuid),
                location: location,
            }));
    };

    const playerCharacters: ICardData[] = useMemo(
        () => attachShiftedCards(playerCharactersCards, playerShiftedCards),
        [playerCharactersCards, playerShiftedCards]
    );
    const playerItems: ICardData[] = useMemo(() => playerItemsCards, [playerItemsCards]);
    const playerLocations: ICardData[] = useMemo(() => playerLocationsCards, [playerLocationsCards]);
    const opponentCharacters: ICardData[] = useMemo(
        () => attachShiftedCards(opponentCharactersCards, opponentShiftedCards),
        [opponentCharactersCards, opponentShiftedCards]
    );
    const opponentItems: ICardData[] = useMemo(() => opponentItemsCards, [opponentItemsCards]);
    const opponentLocations: ICardData[] = useMemo(() => opponentLocationsCards, [opponentLocationsCards]);


    const shouldFade = (removedCard: ICardData) =>
        allDiscardedCards.some((discardedCard: ICardData) => discardedCard.uuid === removedCard.uuid);

    const { fadingCards: playerCharactersFadingCards } = useFadingLayer({
        currentCards: playerCharacters,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });
    const { fadingCards: playerItemsFadingCards } = useFadingLayer({
        currentCards: playerItems,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });
    const { fadingCards: playerLocationsFadingCards } = useFadingLayer({
        currentCards: playerLocations,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });
    const { fadingCards: opponentCharactersFadingCards } = useFadingLayer({
        currentCards: opponentCharacters,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });
    const { fadingCards: opponentItemsFadingCards } = useFadingLayer({
        currentCards: opponentItems,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });
    const { fadingCards: opponentLocationsFadingCards } = useFadingLayer({
        currentCards: opponentLocations,
        shouldFade: shouldFade,
        fadeDurationMs: 500,
    });

    const displayPlayerCharacters: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(playerCharactersFadingCards.values()).filter(
            (c) => c.card.controllerId === connectedPlayer && c.card.type === 'character'
        );
        const allCards = [...(playerCharacters || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [playerCharacters, playerCharactersFadingCards, connectedPlayer]);

    const displayPlayerItems: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(playerItemsFadingCards.values()).filter(
            (c) => c.card.controllerId === connectedPlayer && c.card.type === 'item'
        );
        const allCards = [...(playerItems || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [playerItems, playerItemsFadingCards, connectedPlayer]);

    const displayPlayerLocations: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(playerLocationsFadingCards.values()).filter(
            (c) => c.card.controllerId === connectedPlayer && c.card.type === 'location'
        );
        const allCards = [...(playerLocations || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [playerLocations, playerLocationsFadingCards, connectedPlayer]);


    const displayOpponentCharacters: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(opponentCharactersFadingCards.values()).filter(
            (c) => c.card.controllerId === opponentPlayer && c.card.type === 'character'
        );
        const allCards = [...(opponentCharacters || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [opponentCharacters, opponentCharactersFadingCards, opponentPlayer]);

    const displayOpponentItems: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(opponentItemsFadingCards.values()).filter(
            (c) => c.card.controllerId === opponentPlayer && c.card.type === 'item'
        );
        const allCards = [...(opponentItems || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [opponentItems, opponentItemsFadingCards, opponentPlayer]);

    const displayOpponentLocations: ICardDataWithFade[] = useMemo(() => {
        const fading = Array.from(opponentLocationsFadingCards.values()).filter(
            (c) => c.card.controllerId === opponentPlayer && c.card.type === 'location'
        );
        const allCards = [...(opponentLocations || [])];
        fading.forEach(({ card, position }) => {
            const cardWithFade: ICardDataWithFade = { ...card, isFading: true };
            allCards.splice(position, 0, cardWithFade);
        });
        return allCards;
    }, [opponentLocations, opponentLocationsFadingCards, opponentPlayer]);




    const playerLocationsGrouped = useMemo(
        () => groupLocations(displayPlayerLocations, displayPlayerCharacters),
        [displayPlayerLocations, displayPlayerCharacters]
    );
    const opponentLocationsGrouped = useMemo(
        () => {
            console.log('displayOpponentCharacters', displayOpponentCharacters)
            return groupLocations(displayOpponentLocations, displayOpponentCharacters);
        },
        [displayOpponentLocations, displayOpponentCharacters]
    );

    return {
        displayPlayerCharacters: displayPlayerCharacters.filter((card) => card.parentLocationId === undefined),
        displayPlayerItems,
        displayPlayerLocations: displayPlayerLocations.filter((card) => (card.charactersInIds ?? []).length === 0),
        displayOpponentCharacters: displayOpponentCharacters.filter((card) => card.parentLocationId === undefined),
        displayOpponentItems,
        displayOpponentLocations: displayOpponentLocations.filter((card) => (card.charactersInIds ?? []).length === 0),
        playerLocationsGrouped,
        opponentLocationsGrouped,
        newShiftedParentIds,
    };
}
