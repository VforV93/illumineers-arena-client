import React, { useMemo } from 'react';
import { Box, Grid2 as Grid } from '@mui/material';
import { debugBorder, isBreakpointOverlayEnabled } from '@/app/_utils/debug';
import { ICardData } from '../../_sharedcomponents/Cards/CardTypes';
import { IPlayBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import BreakpointOverlay from './BreakpointOverlay';
import MessageBox from './MessageBox';
import DeckDiscard from './PlayerTray/DeckDiscard';
import LoreCounter from './LoreCounter/LoreCounter';
import PlayerGrid from '../PlayerGrid';
import useFadingLayer, { CardWithFade } from './useFadingLayer';
import useShiftAnimation from './useShiftAnimation';


const CHARACTER_ARENA = 'character';
const ITEM_ARENA = 'item';
const LOCATION_ARENA = 'location';

export type locationGroup = {
    characters: ICardData[];
    location: ICardData;
}

const PlayBoard: React.FC<IPlayBoardProps> = () => {
    // const { isPortrait } = useScreenOrientation();
    const boardRef = React.useRef<HTMLDivElement>(null);

    // New shifted card receiver highlight will be initialized after shifted arrays are defined

    // Location grouping is memoized below; no local previous state needed


    // ------------------------CONTEXT------------------------//
    /**
     * Takes an array of cards which can be main units or upgrades,
     * and returns a new array of only upgrades,
     */
    // const findUpgrades = (cards: ICardData[]): Record<string, ICardData[]> => {
    //     // Group upgrades by their parentCardId
    //     const upgradesByParentId: Record<string, ICardData[]> = {};

    //     cards.forEach((card) => {
    //         if (card.parentCardId) {
    //             // If this card is actually an upgrade that references a parent ID
    //             if (!upgradesByParentId[card.parentCardId]) {
    //                 upgradesByParentId[card.parentCardId] = [];
    //             }
    //             upgradesByParentId[card.parentCardId].push(card);
    //         }
    //     });
    //     return upgradesByParentId
    // }

    /**
     * Takes an array of cards which can be main units or upgrades,
     * and returns a new array of only main cards,
     * each including a subcards array with any matching upgrades.
     */
    // const attachUpgrades = (cards: ICardData[], upgradesByParentId: Record<string, ICardData[]>): ICardData[] => {
    //     // For each "main" card (has NO parentCardId), attach the subcards
    //     const mainCards = cards
    //         .filter((card) => !card.parentCardId)
    //         .map((card) => ({
    //             ...card,
    //             subcards: card.uuid ? upgradesByParentId[card.uuid] ?? [] : [], // attach any upgrades belonging to this card
    //         }));
    //     return mainCards;
    // }

    /**
     * Takes an array of main unit cards and an array of captured cards,
     * and returns a new array of unit cards where each card has a `capturedCards`
     * property containing any captured cards that reference its uuid.
     */
    const attachShiftedCards = (
        cards: ICardData[],
        shiftedCards: ICardData[]
    ): ICardData[] => {
        // Group captured cards by their parentCardId
        const shiftedMapping: Record<string, ICardData[]> = {};

        shiftedCards.forEach((card) => {
            if (card.parentCardId) {
                if (!shiftedMapping[card.parentCardId]) {
                    shiftedMapping[card.parentCardId] = [];
                }
                shiftedMapping[card.parentCardId].push(card);
            }
        });

        // For each main unit card, attach any matching captured cards
        return cards.map((card) => ({
            ...card,
            shiftedCards: card.uuid ? shiftedMapping[card.uuid] ?? [] : [],
        }));
    };

    const groupLocations = (locations: ICardData[], characters: ICardData[]): locationGroup[] => {
        return locations.filter((location) => (location.charactersInIds ?? []).length !== 0).map((location) => ({
            characters: characters.filter((character) => !!character.parentLocationId && character.parentLocationId === location.uuid),
            location: location,
        }));
    };

    const { gameState, connectedPlayer, getOpponent } = useGame();

    // const characterArenaPlayer = gameState?.players[connectedPlayer].cardPiles["character"];
    // const characterArenaOpponent = gameState?.players[getOpponent(connectedPlayer)].cardPiles["character"];




    const opponentPlayer = getOpponent(connectedPlayer);

    const playerCharactersCards = gameState?.players[connectedPlayer].cardPiles[CHARACTER_ARENA];
    const playerItemsCards = gameState?.players[connectedPlayer].cardPiles[ITEM_ARENA];
    const playerLocationsCards = gameState?.players[connectedPlayer].cardPiles[LOCATION_ARENA];
    const opponentCharactersCards = gameState?.players[opponentPlayer].cardPiles[CHARACTER_ARENA];
    const opponentItemsCards = gameState?.players[opponentPlayer].cardPiles[ITEM_ARENA];
    const opponentLocationsCards = gameState?.players[opponentPlayer].cardPiles[LOCATION_ARENA];


    const playerShiftedCards = gameState?.players[connectedPlayer].cardPiles['shift'];
    const opponentShiftedCards = gameState?.players[opponentPlayer].cardPiles['shift'];
    // New shifted card receiver highlight
    const { newShiftedParentIds } = useShiftAnimation({
        playerShiftedCards,
        opponentShiftedCards,
        durationMs: 1000,
    });

    const allDiscardedCards = [...gameState?.players[connectedPlayer].cardPiles['discard'], ...gameState?.players[opponentPlayer].cardPiles['discard']];

    // const allCardsInArena = [...rawPlayerUnits, ...rawOpponentUnits];
    // const allShiftedCards = [...playerShiftedCards, ...opponentShiftedCards];

    // const upgradeMapping = findUpgrades(allCardsInArena);

    // attach upgrades to the unit cards
    // const playerUnitsWithUpgrades = attachUpgrades(rawPlayerUnits, upgradeMapping);
    // const opponentUnitsWithUpgrades = attachUpgrades(rawOpponentUnits, upgradeMapping);


    // attach capturedCards to the unit cards
    const playerCharacters: ICardData[] = useMemo(() => attachShiftedCards(playerCharactersCards, playerShiftedCards), [playerCharactersCards, playerShiftedCards]);
    const playerItems: ICardData[] = useMemo(() => playerItemsCards, [playerItemsCards]);
    const playerLocations: ICardData[] = useMemo(() => playerLocationsCards, [playerLocationsCards]);
    const opponentCharacters: ICardData[] = useMemo(() => attachShiftedCards(opponentCharactersCards, opponentShiftedCards), [opponentCharactersCards, opponentShiftedCards]);
    const opponentItems: ICardData[] = useMemo(() => opponentItemsCards, [opponentItemsCards]);
    const opponentLocations: ICardData[] = useMemo(() => opponentLocationsCards, [opponentLocationsCards]); // fakeLocations

    const playerLocationsGrouped = useMemo(() => groupLocations(playerLocationsCards, playerCharacters), [playerLocationsCards, playerCharacters]);
    const opponentLocationsGrouped = useMemo(() => groupLocations(opponentLocationsCards, opponentCharactersCards), [opponentLocationsCards, opponentCharactersCards]);

    console.log('playerLocationsGrouped', playerLocationsGrouped);
    console.log('opponentLocationsGrouped', opponentLocationsGrouped);

    // Build a base list of all currently present cards for fading detection
    // const allCurrentBaseCards: ICardData[] = useMemo(() => (
    //     [
    //         ...(playerCharacters || []),
    //         ...(playerItems || []),
    //         ...(playerLocations || []),
    //         ...(opponentCharacters || []),
    //         ...(opponentItems || []),
    //         ...(opponentLocations || []),
    //     ]
    // ), [playerCharacters, playerItems, playerLocations, opponentCharacters, opponentItems, opponentLocations]);


    const shouldFade = (removedCard: ICardData) => allDiscardedCards.some((discardedCard: ICardData) => discardedCard.uuid === removedCard.uuid);   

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

    // Build display arrays: current cards + any fading-removed cards
    const displayPlayerCharacters: ICardData[] = useMemo(() => {
        const fading = Array.from(playerCharactersFadingCards.values()).filter((c) => c.card.controllerId === connectedPlayer && c.card.type === 'character');
        const allCards = [...(playerCharacters || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [playerCharacters, playerCharactersFadingCards, connectedPlayer]);

    const displayPlayerItems: ICardData[] = useMemo(() => {
        const fading = Array.from(playerItemsFadingCards.values()).filter((c) => c.card.controllerId === connectedPlayer && c.card.type === 'item');
        const allCards = [...(playerItems || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [playerItems, playerItemsFadingCards, connectedPlayer]);

    const displayPlayerLocations: ICardData[] = useMemo(() => {
        const fading = Array.from(playerLocationsFadingCards.values()).filter((c) => c.card.controllerId === connectedPlayer && c.card.type === 'location');
        const allCards = [...(playerLocations || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [playerLocations, playerLocationsFadingCards, connectedPlayer]);

    const opponentId = getOpponent(connectedPlayer);

    const displayOpponentCharacters: ICardData[] = useMemo(() => {
        const fading = Array.from(opponentCharactersFadingCards.values()).filter((c) => c.card.controllerId === opponentId && c.card.type === 'character');
        const allCards = [...(opponentCharacters || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [opponentCharacters, opponentCharactersFadingCards, opponentId]);

    const displayOpponentItems: ICardData[] = useMemo(() => {
        const fading = Array.from(opponentItemsFadingCards.values()).filter((c) => c.card.controllerId === opponentId && c.card.type === 'item');
        const allCards = [...(opponentItems || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [opponentItems, opponentItemsFadingCards, opponentId]);

    const displayOpponentLocations: ICardData[] = useMemo(() => {
        const fading = Array.from(opponentLocationsFadingCards.values()).filter((c) => c.card.controllerId === opponentId && c.card.type === 'location');
        const allCards = [...(opponentLocations || [])];
        
        // Insert fading cards at their original position
        fading.forEach(({card, position}) => {
            allCards.splice(position, 0, card);
        });
        
        return allCards;
    }, [opponentLocations, opponentLocationsFadingCards, opponentId]);


    // Fading animation is handled by useFadingLayer

    // New shifted animation handled by useShiftAnimation

    // Portrait mode grid configuration -- far less here as we are dealing with
    // one set of breakpoints (we don't have landscape ones.. yet)
    // const portraitGridTemplateColumns = {
    //     xs: 'repeat(4, 1fr)',      // Small screens: 4 columns
    //     sm: 'repeat(6, 1fr)',      // Small-medium: 6 columns
    //     md: 'repeat(8, 1fr)',      // Medium: 8 columns
    //     lg: 'repeat(10, 1fr)',     // Large: 10 columns
    //     xl: 'repeat(12, 1fr)',     // Extra large: 12 columns
    // };

    // // Landscape mode grid configuration
    // const landscapeGridTemplateColumns = {
    //     xs: 'repeat(6, 1fr)',      // Small screens: 6 columns
    //     sm: 'repeat(8, 1fr)',      // Small-medium: 8 columns
    //     md: 'repeat(8, 1fr)',     // Medium: 10 columns
    //     lg: 'repeat(11, 1fr)',     // Large: 12 columns
    //     xl: 'repeat(14, 1fr)',     // Extra large: 14 columns
    //     xxl: 'repeat(16, 1fr)',    // 2XL: 16 columns
    //     xxxl: 'repeat(18, 1fr)'    // 3XL: 18 columns
    // };

    // Use appropriate grid template based on orientation
    // const responsiveGridTemplateColumns = isPortrait ? portraitGridTemplateColumns : landscapeGridTemplateColumns;

    const styles = {
        mainBoxStyle: {
            position: 'relative',
            height: '100%',
            width: '100%',
            overflow: 'hidden',
        },
        containerStyle: {
            ...debugBorder('green'),
            height: '100%',
            justifyContent: 'space-between',
            display: 'flex',
            flexDirection: 'column',
        },
        playerContainerStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            flexDirection: 'row',
            gap: '0.5rem',
            height: '45%',
        },
        leftSide: {
            ...debugBorder('blue'),
            display: 'flex',
            width: 'min(6%, 128px)',
            flexDirection: 'column',
        },
        loreSpace: {
            flex: '0 0 30%',
            display: 'flex',
        },
        playerDeckStyle: {
            ...debugBorder('blue'),
            width: '100%',
            display: 'flex',
            flex: '0 0 70%',
            borderRadius: '0.5rem',
        },
    };

    return (
        <Box sx={styles.mainBoxStyle} ref={boardRef}>
            {/* Temporary test button for shifted card animation */}
            {/* <Box sx={{ position: 'absolute', top: '10px', right: '10px', zIndex: 1000 }}>
                <button 
                    onClick={() => {
                        // Simulate a new shifted card being added
                        const testParentId = displayPlayerCharacters[0]?.uuid || displayOpponentCharacters[0]?.uuid;
                        if (testParentId) {
                            console.log('Test button clicked - triggering animation for:', testParentId);
                            setNewShiftedParentIds(new Set([testParentId]));
                            
                            // Clear the animation after it completes
                            setTimeout(() => {
                                setNewShiftedParentIds(new Set());
                            }, 1000);
                        } else {
                            console.log('No cards available for testing animation');
                        }
                    }}
                    style={{
                        padding: '8px 16px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    Test Shifted Animation
                </button>
            </Box> */}

            <Grid direction="column" sx={styles.containerStyle}>
                <Box sx={styles.playerContainerStyle}>
                    <Box sx={styles.leftSide}>
                        <Box sx={styles.playerDeckStyle}>
                            <DeckDiscard trayPlayer={opponentPlayer} isOpponent />
                        </Box>
                        <Box sx={styles.loreSpace}>
                            <LoreCounter player={opponentPlayer} />
                        </Box>
                    </Box>
                    <PlayerGrid
                        characters={displayOpponentCharacters.filter((card) => card.parentLocationId === undefined)}
                        items={displayOpponentItems}
                        locations={displayOpponentLocations.filter((card) => (card.charactersInIds ?? []).length === 0)}
                        newShiftedParentIds={newShiftedParentIds}
                        fadingCards={Array.from(new Map([...opponentCharactersFadingCards, ...opponentItemsFadingCards, ...opponentLocationsFadingCards]).values()).map((card) => card.card.uuid)}
                        locationsGrouped={opponentLocationsGrouped}
                    />
                </Box>
                <MessageBox />
                <Box sx={styles.playerContainerStyle}>
                    <Box sx={styles.leftSide}>
                        <Box sx={styles.loreSpace}>
                            <LoreCounter player={connectedPlayer} />
                        </Box>
                        <Box sx={styles.playerDeckStyle}>
                            <DeckDiscard trayPlayer={connectedPlayer} />
                        </Box>
                    </Box>
                    <PlayerGrid
                        characters={displayPlayerCharacters.filter((card) => card.parentLocationId === undefined)}
                        items={displayPlayerItems}
                        locations={displayPlayerLocations.filter((card) => (card.charactersInIds ?? []).length === 0)}
                        newShiftedParentIds={newShiftedParentIds}
                        fadingCards={Array.from(new Map([...playerCharactersFadingCards, ...playerItemsFadingCards, ...playerLocationsFadingCards]).values()).map((card) => card.card.uuid)}
                        locationsGrouped={playerLocationsGrouped}
                    />
                </Box>
            </Grid>

            {/* Show BreakpointOverlay when enabled in environment variables */}
            {isBreakpointOverlayEnabled() && <BreakpointOverlay />}
        </Box>
    );
};

export default PlayBoard;