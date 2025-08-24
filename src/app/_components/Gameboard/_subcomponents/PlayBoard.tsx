import React, { useMemo } from 'react';
import { Box, Grid2 as Grid, Typography } from '@mui/material';
import { debugBorder, isBreakpointOverlayEnabled } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import GameCard from '../../_sharedcomponents/Cards/GameCard';
import { ICardData, CardStyle } from '../../_sharedcomponents/Cards/CardTypes';
import { IPlayBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import BreakpointOverlay from './BreakpointOverlay';
import CardActionTray from './PlayerTray/CardActionTray';


const CHARACTER_ARENA = 'character';
const ITEM_ARENA = 'item';
const LOCATION_ARENA = 'location';

const PlayBoard: React.FC<IPlayBoardProps> = ({
    arena = 'play'
}) => {
    const { isPortrait } = useScreenOrientation();
    const boardRef = React.useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = React.useState(0);
    React.useEffect(() => {
        const el = boardRef.current;
        if (!el) return;
        const update = () => setContainerWidth(el.getBoundingClientRect().width);
        update();
        const ro = new ResizeObserver(() => update());
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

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
    const playerCharacters = useMemo(() => attachShiftedCards([...playerCharactersCards, ...playerLocationsCards], playerShiftedCards), [playerCharactersCards, playerLocationsCards, playerShiftedCards]);
    const playerItems = useMemo(() => attachShiftedCards(playerItemsCards, playerShiftedCards), [playerItemsCards, playerShiftedCards]);
    const playerLocations = useMemo(() => attachShiftedCards(playerLocationsCards, playerShiftedCards), [playerLocationsCards, playerShiftedCards]);
    const opponentCharacters = useMemo(() => attachShiftedCards([...opponentCharactersCards, ...opponentLocationsCards], opponentShiftedCards), [opponentCharactersCards, opponentLocationsCards, opponentShiftedCards]);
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

    const opponentId = getOpponent(connectedPlayer);
    const displayOpponentCharacters = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === opponentId && c.type === 'character');
        return [...(opponentCharacters || []), ...fading];
    }, [opponentCharacters, fadingCards, opponentId]);

    const displayOpponentItems = useMemo(() => {
        const fading = Array.from(fadingCards.values()).filter((c) => c.controllerId === opponentId && c.type === 'item');
        return [...(opponentItems || []), ...fading];
    }, [opponentItems, fadingCards, opponentId]);


    // Detect card removal and trigger fade-out animation
    React.useEffect(() => {
        console.log('Current playerCharacters:', playerCharacters);
        console.log('Previous playerCharacters:', prevPlayerCharacters);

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
        xs: 'repeat(6, minmax(3.5rem, 1fr))',
        // sm: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphoneSE: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphone12: 'repeat(3, minmax(3.5rem, 5rem))',
        md: 'repeat(8, minmax(3.5rem, 1fr))',
        // iphone14max: 'repeat(3, minmax(1rem, 5rem))',
        // ipadMini: 'repeat(3, minmax(3.5rem, 5.5rem))',
        // ipadAir: 'repeat(3, minmax(3.5rem, 6rem))',
        lg: 'repeat(8, minmax(3.5rem, 1fr))',
        // ipadPro: 'repeat(3, minmax(3.5rem, 7rem))',
        // xl: 'repeat(5, minmax(3.5rem, 7rem))',
        // xxl: 'repeat(6, minmax(3.5rem, 7rem))',
        // xxxl: 'repeat(10, minmax(3.5rem, 7rem))'
    };

    // Landscape mode grid configuration
    const landscapeGridTemplateColumns = {
        xs: 'repeat(8, minmax(3.5rem, 1fr))',
        // sm: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphoneSE: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphone12: 'repeat(3, minmax(3.5rem, 5rem))',
        // md: 'repeat(3, minmax(3.5rem, 5.5em))',
        // iphone14max: 'repeat(3, minmax(1rem, 5rem))',
        // ipadMini: 'repeat(7, minmax(3.5rem, 1fr))',
        // ipadAir: 'repeat(8, minmax(3.5rem, 1fr))',
        lg: 'repeat(10, minmax(3.5rem, 1fr))',
        // ipadPro: 'repeat(7, minmax(3.5rem, 1fr))',
        xl: 'repeat(10, minmax(3.5rem, 1fr))',
        xxl: 'repeat(12, minmax(3.5rem, 1fr))',
        xxxl: 'repeat(12, minmax(3.5rem, 1fr))'
    };

    // Use appropriate grid template based on orientation
    const responsiveGridTemplateColumns = isPortrait ? portraitGridTemplateColumns : landscapeGridTemplateColumns;


    const promptTitle = gameState?.players[connectedPlayer].promptState.promptTitle;
    const menuTitle = gameState?.players[connectedPlayer].promptState.menuTitle;

    const styles = {
        mainBoxStyle: {
            position: 'relative',
            height: '100%',
            width: '100%',
            // padding: '1rem 1rem',
            overflow: 'hidden',
        },
        containerStyle: {
            ...debugBorder('green'),
            height: '100%',
            justifyContent: 'space-between',
            display: 'flex',
            flexDirection: 'column',
        },
        messageBoxStyle: {
            ...debugBorder('yellow'),
            display: 'flex',
            height: '10%',
            padding: '0.2rem',
            gap: '4px',
        },
        messageBoxContent: {
            flex: '0 0 80%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            zIndex: '1',
            width: '100%',
            pointerEvents: 'none',
        },
        actionTrayContainer: {
            flex: '0 0 20%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
        },
        centralPromptContainer: {
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: '1',
            // left: sidebarOpen ? 'calc(50vw - min(10%, 140px))' : '50vw',
            transition: 'left 0.3s ease-in-out',
            width: '100%',
            pointerEvents: 'none',
        },
        promptStyle: {
            textAlign: 'center',
            fontSize: '1.3em',
            padding: '0.5rem',
            position: 'relative',
            textShadow: !menuTitle ? 'none' : promptTitle ? '1px 0 var(--initiative-blue), -1px 0 var(--initiative-blue), 0 1px var(--initiative-blue), 0 -1px var(--initiative-blue), 1px 1px var(--initiative-blue), -1px -1px var(--initiative-blue), 1px -1px var(--initiative-blue), -1px 1px var(--initiative-blue)' : '1px 0 var(--initiative-red), -1px 0 var(--initiative-red), 0 1px var(--initiative-red), 0 -1px var(--initiative-red), 1px 1px var(--initiative-red), -1px -1px var(--initiative-red), 1px -1px var(--initiative-red), -1px 1px var(--initiative-red)',
            filter: !menuTitle ? 'none' : promptTitle ? 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-blue))' : 'drop-shadow(0.1em 0.1em 0.1em var(--initiative-red))',
            // border: !menuTitle ? 'none' : promptTitle ? '1px solid var(--initiative-blue)' : '1px solid var(--initiative-red)',
            // borderRadius: '20px',
            // boxShadow: !menuTitle ? 'none' : promptTitle ? '2px 2px 15px var(--initiative-blue), -2px -2px 15px var(--initiative-blue)' : '2px 2px 15px var(--initiative-red), -2px -2px 15px var(--initiative-red)',
        },
        promptShadow: {
            position: 'absolute',
            top: '22%',
            left: 0,
            width: '100%',
            height: '60%',
            zIndex: -1,
            background: 'rgba(0, 0, 0, 1)',
            filter: 'blur(10px)',
            WebkitFilter: 'blur(10px)'
        },
        opponentGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            height: '45%',
            padding: '0.2rem',
            borderRadius: '0.5rem',
            border: '2px solid #475569',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        // opponentCharactersColumnStyle: {
        //     flex: 1,
        //     display: 'flex',
        //     flexWrap: 'wrap',
        //     alignContent: 'flex-end',
        //     gap: '1rem',
        //     justifyContent: 'flex-start',
        // },
        // opponentItemsColumnStyle: {
        //     flex: 1,
        //     display: 'flex',
        //     flexWrap: 'wrap',
        //     alignContent: 'flex-end',
        //     gap: '1rem',
        //     justifyContent: 'flex-end',
        // },
        opponentCharactersGridStyle: {
            ...debugBorder('red'),
            display: 'grid',
            gap: '1rem',
            direction: 'ltr',
            gridTemplateColumns: responsiveGridTemplateColumns,
            gridTemplateRows: 'repeat(2, minmax(3.5rem, 1fr))',
            gridAutoFlow: 'row dense',
            width: '100%',
            alignContent: 'start',
            justifyContent: 'start',
        },
        opponentItemsGridStyle: {
            ...debugBorder('red'),
            display: 'grid',
            gap: '1rem',
            direction: 'rtl',
            gridTemplateColumns: responsiveGridTemplateColumns,
            gridTemplateRows: 'repeat(auto-fill, minmax(3.5rem, 1fr))',
            alignContent: 'start',
            justifyContent: 'start',
        },
        playerGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            height: '45%',
            padding: '0.1rem',
            borderRadius: '0.5rem',
            border: '2px solid #475569',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        // playerCharactersColumnStyle: {
        //     flex: 1,
        //     display: 'flex',
        //     flexWrap: 'wrap',
        //     alignContent: 'flex-start',
        //     gap: '1rem',
        //     justifyContent: 'flex-start',
        // },
        // playerItemsColumnStyle: {
        //     flex: 1,
        //     display: 'flex',
        //     flexWrap: 'wrap',
        //     alignContent: 'flex-start',
        //     gap: '1rem',
        //     justifyContent: 'flex-end',
        // },
        playerCharactersGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '1rem',
            direction: 'ltr',
            gridTemplateColumns: responsiveGridTemplateColumns,
            gridTemplateRows: 'repeat(2, minmax(3.5rem, 1fr))',
            gridAutoFlow: 'row dense',
            width: '100%',
            alignContent: 'end',
            justifyContent: 'start',
        },
        playerItemsGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '1rem',
            direction: 'rtl',
            gridTemplateColumns: responsiveGridTemplateColumns,
            gridTemplateRows: 'repeat(auto-fill, minmax(3.5rem, 1fr))',
            alignContent: 'end',
            justifyContent: 'start',
        },
        // Animation styles for shifted card entrance
        shiftedCardAnimation: {
            animation: 'dropCard 1s ease forwards',
            borderRadius: '0.5rem',
            '@keyframes dropCard': {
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
            },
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
                <Box sx={styles.opponentGridStyle}>
                    {displayOpponentCharacters.length > 0 && <Box sx={styles.opponentCharactersGridStyle}>
                        {displayOpponentCharacters.map((card: ICardData) => (
                            <Box key={card.uuid} sx={{ perspective: '1000px' }}>
                                <Box sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    }
                    {displayOpponentItems.length > 0 && <Box sx={styles.opponentItemsGridStyle}>
                        {displayOpponentItems.map((card: ICardData) => (
                            <Box key={card.uuid} sx={{ perspective: '1000px' }}>
                                <Box sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    }
                </Box>
                <Box sx={styles.messageBoxStyle}>
                    <Box sx={styles.messageBoxContent}>
                        <Box sx={styles.centralPromptContainer}>
                            <Box sx={styles.promptStyle}>
                                {menuTitle}
                                <Box sx={styles.promptShadow} />
                            </Box>
                        </Box>
                    </Box>
                    <Box sx={styles.actionTrayContainer}>
                        <CardActionTray />
                    </Box>
                </Box>
                <Box sx={styles.playerGridStyle}>
                    {displayPlayerCharacters.length > 0 && <Box sx={styles.playerCharactersGridStyle}>
                        {displayPlayerCharacters.map((card: ICardData) => (
                            <Box key={card.uuid} sx={{ perspective: '1000px' }}>
                                <Box sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    }
                    {displayPlayerItems.length > 0 && <Box sx={styles.playerItemsGridStyle}>
                        {displayPlayerItems.map((card: ICardData) => (
                            <Box key={card.uuid} sx={{ perspective: '1000px' }}>
                                <Box sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                                    <GameCard
                                        key={card.uuid}
                                        card={card}
                                        subcards={card.subcards}
                                        cardStyle={CardStyle.InPlay}
                                        isFading={fadingCards.has(card.uuid)}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    }
                </Box>
            </Grid>

            {/* Show BreakpointOverlay when enabled in environment variables */}
            {isBreakpointOverlayEnabled() && <BreakpointOverlay />}
        </Box>
    );
};

export default PlayBoard;