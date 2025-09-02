import React, { useMemo } from 'react';
import { Box, Grid2 as Grid, keyframes, Typography, useMediaQuery, useTheme } from '@mui/material';
import { debugBorder, isBreakpointOverlayEnabled } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import GameCard from '../../_sharedcomponents/Cards/GameCard';
import { ICardData, CardStyle } from '../../_sharedcomponents/Cards/CardTypes';
import { IPlayBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import BreakpointOverlay from './BreakpointOverlay';
import MessageBox from './MessageBox';
import DeckDiscard from './PlayerTray/DeckDiscard';
import LoreCounter from './LoreCounter/LoreCounter';


const CHARACTER_ARENA = 'character';
const ITEM_ARENA = 'item';
const LOCATION_ARENA = 'location';

const PlayBoard: React.FC<IPlayBoardProps> = ({
    arena = 'play'
}) => {
    const { isPortrait } = useScreenOrientation();
    const theme = useTheme();
    const isXs = useMediaQuery(theme.breakpoints.only('xs'));
    const isSm = useMediaQuery(theme.breakpoints.only('sm'));
    const isMd = useMediaQuery(theme.breakpoints.only('md'));
    const isLg = useMediaQuery(theme.breakpoints.only('lg'));
    const isXl = useMediaQuery(theme.breakpoints.only('xl'));
    const isXxl = useMediaQuery(theme.breakpoints.only('xxl'));
    const isXxxl = useMediaQuery(theme.breakpoints.only('xxxl'));
    const boardRef = React.useRef<HTMLDivElement>(null);

    // State to track cards that are fading out
    const [fadingCards, setFadingCards] = React.useState<Map<string, ICardData>>(new Map());

    // Track parent card IDs that just received a shifted card (to animate the receiver)
    const [newShiftedParentIds, setNewShiftedParentIds] = React.useState<Set<string>>(new Set());

    // Separate state variables that are only updated in useEffect
    const [prevPlayerCharacters, setPrevPlayerCharacters] = React.useState<ICardData[]>([]);
    const [prevPlayerItems, setPrevPlayerItems] = React.useState<ICardData[]>([]);
    const [prevOpponentCharacters, setPrevOpponentCharacters] = React.useState<ICardData[]>([]);
    const [prevOpponentItems, setPrevOpponentItems] = React.useState<ICardData[]>([]);

    // Track previous shifted cards to detect new additions
    const [prevPlayerShiftedCards, setPrevPlayerShiftedCards] = React.useState<ICardData[]>([]);
    const [prevOpponentShiftedCards, setPrevOpponentShiftedCards] = React.useState<ICardData[]>([]);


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


    const { gameState, connectedPlayer, getOpponent } = useGame();

    // const characterArenaPlayer = gameState?.players[connectedPlayer].cardPiles["character"];
    // const characterArenaOpponent = gameState?.players[getOpponent(connectedPlayer)].cardPiles["character"];

    // const itemArenaPlayer = gameState?.players[connectedPlayer].cardPiles["item"];
    // const itemArenaOpponent = gameState?.players[getOpponent(connectedPlayer)].cardPiles["item"];

    // const locationArenaPlayer = gameState?.players[connectedPlayer].cardPiles["location"];
    // const locationArenaOpponent = gameState?.players[getOpponent(connectedPlayer)].cardPiles["location"];

    // const playerCards = [...characterArenaPlayer, ...itemArenaPlayer, ...locationArenaPlayer];
    // const opponentCards = [...characterArenaOpponent, ...itemArenaOpponent, ...locationArenaOpponent];

    const opponentPlayer = getOpponent(connectedPlayer);

    const playerCharactersCards = gameState?.players[connectedPlayer].cardPiles[CHARACTER_ARENA];
    const playerItemsCards = gameState?.players[connectedPlayer].cardPiles[ITEM_ARENA];
    const playerLocationsCards = gameState?.players[connectedPlayer].cardPiles[LOCATION_ARENA];
    const opponentCharactersCards = gameState?.players[opponentPlayer].cardPiles[CHARACTER_ARENA];
    const opponentItemsCards = gameState?.players[opponentPlayer].cardPiles[ITEM_ARENA];
    const opponentLocationsCards = gameState?.players[opponentPlayer].cardPiles[LOCATION_ARENA];

    // const playerCards = gameState?.players[connectedPlayer].cardPiles[arena];
    // const opponentCards = gameState?.players[getOpponent(connectedPlayer)].cardPiles[arena];

    const playerShiftedCards = gameState?.players[connectedPlayer].cardPiles['shift'];
    const opponentShiftedCards = gameState?.players[opponentPlayer].cardPiles['shift'];

    const allDiscardedCards = [...gameState?.players[connectedPlayer].cardPiles['discard'], ...gameState?.players[opponentPlayer].cardPiles['discard']];

    // const allCardsInArena = [...rawPlayerUnits, ...rawOpponentUnits];
    // const allShiftedCards = [...playerShiftedCards, ...opponentShiftedCards];

    // const upgradeMapping = findUpgrades(allCardsInArena);

    // attach upgrades to the unit cards
    // const playerUnitsWithUpgrades = attachUpgrades(rawPlayerUnits, upgradeMapping);
    // const opponentUnitsWithUpgrades = attachUpgrades(rawOpponentUnits, upgradeMapping);


    // attach capturedCards to the unit cards
    const playerCharacters = useMemo(() => attachShiftedCards(playerCharactersCards, playerShiftedCards), [playerCharactersCards, playerShiftedCards]);
    const playerItems = useMemo(() => attachShiftedCards(playerItemsCards, playerShiftedCards), [playerItemsCards, playerShiftedCards]);
    const playerLocations = useMemo(() => attachShiftedCards(playerLocationsCards, playerShiftedCards), [playerLocationsCards, playerShiftedCards]);
    const opponentCharacters = useMemo(() => attachShiftedCards(opponentCharactersCards, opponentShiftedCards), [opponentCharactersCards, opponentShiftedCards]);
    const opponentItems = useMemo(() => attachShiftedCards(opponentItemsCards, opponentShiftedCards), [opponentItemsCards, opponentShiftedCards]);
    const opponentLocations = useMemo(() => attachShiftedCards(opponentLocationsCards, opponentShiftedCards), [opponentLocationsCards, opponentShiftedCards]); // fakeLocations

    // Build display arrays: current cards + any fading-removed cards
    const displayPlayerCharacters = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === connectedPlayer && c.type === 'character');
        return [...(playerCharacters || []), ...fading];
    }, [playerCharacters, fadingCards, connectedPlayer]);

    const displayPlayerItems = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === connectedPlayer && c.type === 'item');
        return [...(playerItems || []), ...fading];
    }, [playerItems, fadingCards, connectedPlayer]);

    const displayPlayerLocations = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === connectedPlayer && c.type === 'location');
        return [...(playerLocations || []), ...fading];
    }, [playerLocations, fadingCards, connectedPlayer]);

    const opponentId = getOpponent(connectedPlayer);
    const displayOpponentCharacters = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === opponentId && c.type === 'character');
        return [...(opponentCharacters || []), ...fading];
    }, [opponentCharacters, fadingCards, opponentId]);

    const displayOpponentItems = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === opponentId && c.type === 'item');
        return [...(opponentItems || []), ...fading];
    }, [opponentItems, fadingCards, opponentId]);

    const displayOpponentLocations = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === opponentId && c.type === 'location');
        return [...(opponentLocations || []), ...fading];
    }, [opponentLocations, fadingCards, opponentId]);


    // Detect card removal and trigger fade-out animation
    React.useEffect(() => {
        const allCurrentCardIds = new Set<string>();
        const allCurrentCards = new Map<string, ICardData>();

        // Collect all current card IDs and data
        playerCharacters?.forEach((card: ICardData) => {
            allCurrentCardIds.add(card.uuid);
            allCurrentCards.set(card.uuid, card);
        });
        playerItems?.forEach((card: ICardData) => {
            allCurrentCardIds.add(card.uuid);
            allCurrentCards.set(card.uuid, card);
        });
        opponentCharacters?.forEach((card: ICardData) => {
            allCurrentCardIds.add(card.uuid);
            allCurrentCards.set(card.uuid, card);
        });
        opponentItems?.forEach((card: ICardData) => {
            allCurrentCardIds.add(card.uuid);
            allCurrentCards.set(card.uuid, card);
        });

        // Collect all previous card IDs and data
        const allPrevCardIds = new Set<string>();
        const allPrevCards = new Map<string, ICardData>();

        prevPlayerCharacters.forEach((card: ICardData) => {
            allPrevCardIds.add(card.uuid);
            allPrevCards.set(card.uuid, card);
        });
        prevPlayerItems.forEach((card: ICardData) => {
            allPrevCardIds.add(card.uuid);
            allPrevCards.set(card.uuid, card);
        });
        prevOpponentCharacters.forEach((card: ICardData) => {
            allPrevCardIds.add(card.uuid);
            allPrevCards.set(card.uuid, card);
        });
        prevOpponentItems.forEach((card: ICardData) => {
            allPrevCardIds.add(card.uuid);
            allPrevCards.set(card.uuid, card);
        });

        // Find cards that were removed (in previous but not in current)
        const removedCardIds = new Set<string>();
        allPrevCardIds.forEach(id => {
            if (!allCurrentCardIds.has(id)) {
                removedCardIds.add(id);
            }
        });

        // If cards were removed, add them to fading state with their data
        if (removedCardIds.size > 0) {
            console.log('Cards removed:', removedCardIds);
            setFadingCards(prev => {
                const newMap = new Map(prev);
                // Get the removed cards from the previous data
                removedCardIds.forEach(id => {
                    const removedCard = allPrevCards.get(id);
                    if (removedCard && allDiscardedCards.some(discardedCard => discardedCard.uuid === removedCard.uuid)) {
                        console.log('Adding to fading:', id, removedCard.name);
                        newMap.set(id, removedCard);
                    }
                });
                return newMap;
            });

            // Remove from fading state after animation completes
            setTimeout(() => {
                setFadingCards(prev => {
                    const newMap = new Map(prev);
                    removedCardIds.forEach(id => newMap.delete(id));
                    return newMap;
                });

                // Update previous state for next comparison
                setPrevPlayerCharacters(playerCharacters || []);
                setPrevPlayerItems(playerItems || []);
                setPrevOpponentCharacters(opponentCharacters || []);
                setPrevOpponentItems(opponentItems || []);
            }, 500);
        }
        else {
            setPrevPlayerCharacters(playerCharacters || []);
            setPrevPlayerItems(playerItems || []);
            setPrevOpponentCharacters(opponentCharacters || []);
            setPrevOpponentItems(opponentItems || []);
        }
    }, [playerCharacters, playerItems, opponentCharacters, opponentItems]);

    // Detect new shifted cards and trigger entrance animation on the parent card
    React.useEffect(() => {
        // Track current shifted IDs if needed in future comparisons

        const prevPlayerShiftedIds = new Set(prevPlayerShiftedCards.map((card: ICardData) => card.uuid));
        const prevOpponentShiftedIds = new Set(prevOpponentShiftedCards.map((card: ICardData) => card.uuid));

        // Find newly added shifted cards
        const newPlayerShiftedCards: ICardData[] = [];
        const newOpponentShiftedCards: ICardData[] = [];

        playerShiftedCards?.forEach((card: ICardData) => {
            if (!prevPlayerShiftedIds.has(card.uuid)) {
                newPlayerShiftedCards.push(card);
            }
        });

        opponentShiftedCards?.forEach((card: ICardData) => {
            if (!prevOpponentShiftedIds.has(card.uuid)) {
                newOpponentShiftedCards.push(card);
            }
        });

        // Add parent IDs of new shifted cards to animation state
        if (newPlayerShiftedCards.length > 0 || newOpponentShiftedCards.length > 0) {
            console.log('New shifted cards detected:', [...newPlayerShiftedCards, ...newOpponentShiftedCards].map((c: ICardData) => c.name));

            // animate the receiver card (parentCardId)
            setNewShiftedParentIds((prev) => {
                const next = new Set(prev);
                [...newPlayerShiftedCards, ...newOpponentShiftedCards].forEach((card: ICardData) => {
                    if (card.parentCardId) {
                        next.add(card.parentCardId);
                    }
                });
                return next;
            });

            // Remove from animation state after animation completes
            setTimeout(() => {
                setNewShiftedParentIds((prev) => {
                    const next = new Set(prev);
                    [...newPlayerShiftedCards, ...newOpponentShiftedCards].forEach((card: ICardData) => {
                        if (card.parentCardId) {
                            next.delete(card.parentCardId);
                        }
                    });
                    return next;
                });
            }, 1000);
        }

        // Update previous shifted card states
        setPrevPlayerShiftedCards(playerShiftedCards || []);
        setPrevOpponentShiftedCards(opponentShiftedCards || []);
    }, [playerShiftedCards, opponentShiftedCards]);

    // Portrait mode grid configuration -- far less here as we are dealing with
    // one set of breakpoints (we don't have landscape ones.. yet)
    const portraitGridTemplateColumns = {
        xs: 'repeat(4, 1fr)',      // Small screens: 4 columns
        sm: 'repeat(6, 1fr)',      // Small-medium: 6 columns
        md: 'repeat(8, 1fr)',      // Medium: 8 columns
        lg: 'repeat(10, 1fr)',     // Large: 10 columns
        xl: 'repeat(12, 1fr)',     // Extra large: 12 columns
    };

    // Landscape mode grid configuration
    const landscapeGridTemplateColumns = {
        xs: 'repeat(6, 1fr)',      // Small screens: 6 columns
        sm: 'repeat(8, 1fr)',      // Small-medium: 8 columns
        md: 'repeat(8, 1fr)',     // Medium: 10 columns
        lg: 'repeat(11, 1fr)',     // Large: 12 columns
        xl: 'repeat(14, 1fr)',     // Extra large: 14 columns
        xxl: 'repeat(16, 1fr)',    // 2XL: 16 columns
        xxxl: 'repeat(18, 1fr)'    // 3XL: 18 columns
    };

    type ColumnsNumber = {
        item: number;
        character: number;
        location: number;
    };

    const columnsnumberLandscape = {
        xs: { item: 1, character: 6, location: 1 },      // Small-medium: 6 columns
        sm: { item: 1, character: 6, location: 1 },      // Small-medium: 8 columns
        md: { item: 1, character: 8, location: 1 },      // Medium: 8 columns
        lg: { item: 2, character: 8, location: 1 },     // Large: 10 columns
        xl: { item: 3, character: 10, location: 1 },     // Extra large: 12 columns
        xxl: { item: 3, character: 10, location: 1 },    // 2XL: 16 columns
        xxxl: { item: 3, character: 10, location: 1 },    // 3XL: 18 columns
    };

    const columnsnumberPortrait = {
        xs: { item: 1, character: 4, location: 1 },      // Small-medium: 6 columns
        sm: { item: 1, character: 6, location: 1 },      // Small-medium: 8 columns
        md: { item: 1, character: 8, location: 1 },      // Medium: 8 columns
        lg: { item: 1, character: 10, location: 1 },     // Large: 10 columns
        xl: { item: 1, character: 10, location: 1 },     // Extra large: 12 columns
    };

    // Use appropriate grid template based on orientation
    const responsiveGridTemplateColumns = isPortrait ? portraitGridTemplateColumns : landscapeGridTemplateColumns;

    const columnsNumber = isPortrait ? columnsnumberPortrait : columnsnumberLandscape;
    
    // Get current column number based on breakpoint
    const getCurrentColumnNumber = (): ColumnsNumber => {
        if (isXxxl) return ('xxxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxxl : columnsNumber.xl);
        if (isXxl) return ('xxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxl : columnsNumber.xl);
        if (isXl) return columnsNumber.xl;
        if (isLg) return columnsNumber.lg;
        if (isMd) return columnsNumber.md;
        if (isSm) return columnsNumber.sm;
        if (isXs) return columnsNumber.xs;
        console.log('columnsNumber', columnsNumber);
        return columnsNumber.lg; // fallback
    };
    
    const currentColumnNumber = getCurrentColumnNumber();


    const dropCardAnimation = keyframes`
        '0%': {
                    transform: 'translateY(-80px) scale(0.95) rotateX(15deg)',
                    opacity: 0,
                    boxShadow: '0 0 0 rgba(255,255,255,0)',
                },
                '60%': {
                    transform: 'translateY(5px) scale(1.02)',
                    opacity: 1,
                    boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
                },
                '80%': {
                    transform: 'translateY(0) scale(1)',
                    opacity: 1,
                    boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
                },
                '100%': {
                    transform: 'translateY(0) scale(1)',
                    opacity: 1,
                },
    `;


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
        opponentGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gridTemplateColumns: responsiveGridTemplateColumns,
            gridAutoRows: 'minmax(0, 1fr)',
            gridAutoFlow: 'row dense',
            gap: '0.3rem',
            flex: 1,
            // padding: '0.2rem',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        opponentCharactersGridStyle: {
            ...debugBorder('red'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: 'subgrid',
            gridColumnStart: '1',
            gridColumnEnd: columnsNumber,
            gridAutoFlow: 'row dense',
            width: '100%',
            alignContent: 'start',
            justifyContent: 'start',
        },
        opponentItemsGridStyle: {
            ...debugBorder('red'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            direction: 'rtl',
            gridTemplateColumns: 'subgrid',
            gridColumnStart: columnsNumber,
            gridColumnEnd: '-1',
            alignContent: 'start',
            justifyContent: 'start',
            overflowY: 'scroll',
            overflowX: 'hidden',
            margin : '0 0.4rem',
        },
        opponentLocationsGridStyle: {
            ...debugBorder('red'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: 'subgrid',
            gridColumnStart: '1',
            gridColumnEnd: columnsNumber,
            gridAutoFlow: 'row dense',
            width: '100%',
            alignContent: 'start',
            justifyContent: 'start',
            // overflowY: 'scroll',
            // overflowX: 'hidden',
            // margin : '0 0.4rem',
        },
        playerGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gridTemplateColumns: `${currentColumnNumber.location*1.5}fr repeat(${currentColumnNumber.character+1}, 1fr)`,
            gridTemplateRows: '1fr 1fr',
            gridRow: '1 / 5',
            gridAutoFlow: 'row dense',
            gap: '0.3rem',
            paddingLeft: '0.2rem',
            flex: 1,
            padding: '0.1rem',
            // borderRadius: '0.5rem',
            // border: '2px solid rgba(0, 0, 0, 0.1)',
            // backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        playerCharactersGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            paddingTop: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: `repeat(${currentColumnNumber.character}, 1fr)`,
            gridAutoFlow: 'row dense',
            gridRow: '1 / 5',
            gridColumn: `${currentColumnNumber.location+1} / ${currentColumnNumber.character+ currentColumnNumber.location + 1}`,
            alignContent: 'start',
            justifyContent: 'start',
            overflow: 'hidden scroll',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        playerItemsGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            // direction: 'rtl',
            gridTemplateColumns: `repeat(${currentColumnNumber.item}, 1fr)`,
            gridTemplateRows: 'repeat(2, 1fr)',
            gridRow: '1 / 5',
            gridColumn: currentColumnNumber.character+1 + currentColumnNumber.location,
            alignContent: 'start',
            overflow: 'hidden scroll',
            width: 'min-content',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        playerLocationsGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            width: '100%',
            gap: '0.3rem',
            padding: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: `repeat(${currentColumnNumber.location*2}, 1fr)`,
            gridAutoFlow: 'row dense',
            gridRow: '1 / 5',
            gridColumn: '1',
            alignContent: 'start',
            justifyContent: 'start',
            '& > div': {
                gridColumn: 'span 2',
            },
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            // overflowY: 'scroll',
            // overflowX: 'hidden',
            // margin : '0 0.4rem',
        },
        // Animation styles for shifted card entrance
        shiftedCardAnimation: {
            animation: `${dropCardAnimation} 1s ease forwards`,
            borderRadius: '0.5rem',
            // '@keyframes dropCard': {
            //     '0%': {
            //         transform: 'translateY(-80px) scale(0.95) rotateX(15deg)',
            //         opacity: 0,
            //         boxShadow: '0 0 0 rgba(255,255,255,0)',
            //     },
            //     '60%': {
            //         transform: 'translateY(5px) scale(1.02)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '80%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '100%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //     },
            // },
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
                    <Box sx={styles.opponentGridStyle}>
                        {displayOpponentCharacters.length > 0 && 
                        <Box sx={styles.opponentCharactersGridStyle}>
                            {displayOpponentCharacters.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                        {displayOpponentItems.length > 0 && 
                        <Box sx={styles.opponentItemsGridStyle}>
                            {displayOpponentItems.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                        {displayOpponentLocations.length > 0 && 
                        <Box sx={styles.opponentLocationsGridStyle}>
                            {displayOpponentLocations.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                    </Box>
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
                    <Box sx={styles.playerGridStyle}>
                        {displayPlayerCharacters.length > 0 && <Box sx={styles.playerCharactersGridStyle}>
                            {displayPlayerCharacters.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                        {displayPlayerItems.length > 0 && <Box sx={styles.playerItemsGridStyle}>
                            {displayPlayerItems.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                        {displayPlayerLocations.length > 0 && 
                        <Box sx={styles.playerLocationsGridStyle}>
                            {displayPlayerLocations.map((card: ICardData) => (
                                <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            ))}
                        </Box>
                        }
                    </Box>
                </Box>
            </Grid>

            {/* Show BreakpointOverlay when enabled in environment variables */}
            {isBreakpointOverlayEnabled() && <BreakpointOverlay />}
        </Box>
    );
};

export default PlayBoard;