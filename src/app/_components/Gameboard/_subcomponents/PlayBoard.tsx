import React from 'react';
import { Box, Grid2 as Grid } from '@mui/material';
import { debugBorder, isBreakpointOverlayEnabled } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import GameCard from '../../_sharedcomponents/Cards/GameCard';
import { ICardData, CardStyle } from '../../_sharedcomponents/Cards/CardTypes';
import { IPlayBoardProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import BreakpointOverlay from './BreakpointOverlay';

const PlayBoard: React.FC<IPlayBoardProps> = ({
    arena = 'play'
}) => {
    const { isPortrait } = useScreenOrientation();
    
    // State to track cards that are fading out
    const [fadingCards, setFadingCards] = React.useState<Map<string, ICardData>>(new Map());
    
    // Separate state variables that are only updated in useEffect
    const [prevPlayerCharacters, setPrevPlayerCharacters] = React.useState<ICardData[]>([]);
    const [prevPlayerItems, setPrevPlayerItems] = React.useState<ICardData[]>([]);
    const [prevOpponentCharacters, setPrevOpponentCharacters] = React.useState<ICardData[]>([]);
    const [prevOpponentItems, setPrevOpponentItems] = React.useState<ICardData[]>([]);
    

    // ------------------------CONTEXT------------------------//
    /**
     * Takes an array of cards which can be main units or upgrades,
     * and returns a new array of only upgrades,
     */
    const findUpgrades = (cards: ICardData[]): Record<string, ICardData[]> => {
        // Group upgrades by their parentCardId
        const upgradesByParentId: Record<string, ICardData[]> = {};

        cards.forEach((card) => {
            if (card.parentCardId) {
                // If this card is actually an upgrade that references a parent ID
                if (!upgradesByParentId[card.parentCardId]) {
                    upgradesByParentId[card.parentCardId] = [];
                }
                upgradesByParentId[card.parentCardId].push(card);
            }
        });
        return upgradesByParentId
    }

    /**
     * Takes an array of cards which can be main units or upgrades,
     * and returns a new array of only main cards,
     * each including a subcards array with any matching upgrades.
     */
    const attachUpgrades = (cards: ICardData[], upgradesByParentId: Record<string, ICardData[]>): ICardData[] => {
        // For each "main" card (has NO parentCardId), attach the subcards
        const mainCards = cards
            .filter((card) => !card.parentCardId)
            .map((card) => ({
                ...card,
                subcards: card.uuid ? upgradesByParentId[card.uuid] ?? [] : [], // attach any upgrades belonging to this card
            }));
        return mainCards;
    }

    /**
     * Takes an array of main unit cards and an array of captured cards,
     * and returns a new array of unit cards where each card has a `capturedCards`
     * property containing any captured cards that reference its uuid.
     */
    const attachCapturedCards = (
        cards: ICardData[],
        capturedCards: ICardData[]
    ): ICardData[] => {
        // Group captured cards by their parentCardId
        const capturedMapping: Record<string, ICardData[]> = {};

        capturedCards.forEach((card) => {
            if (card.parentCardId) {
                if (!capturedMapping[card.parentCardId]) {
                    capturedMapping[card.parentCardId] = [];
                }
                capturedMapping[card.parentCardId].push(card);
            }
        });

        // For each main unit card, attach any matching captured cards
        return cards.map((card) => ({
            ...card,
            capturedCards: card.uuid ? capturedMapping[card.uuid] ?? [] : [],
        }));
    };


    const { gameState, connectedPlayer, getOpponent } = useGame();

    const playerCards = gameState?.players[connectedPlayer].cardPiles[arena];
    const opponentCards = gameState?.players[getOpponent(connectedPlayer)].cardPiles[arena];

    // const playerCapturedCards = gameState?.players[connectedPlayer].cardPiles['capturedZone'];
    // const opponentCapturedCards = gameState?.players[getOpponent(connectedPlayer)].cardPiles['capturedZone'];

    // const allCardsInArena = [...rawPlayerUnits, ...rawOpponentUnits];
    // const allCapturedCards = [...playerCapturedCards, ...opponentCapturedCards];

    // const upgradeMapping = findUpgrades(allCardsInArena);

    // attach upgrades to the unit cards
    // const playerUnitsWithUpgrades = attachUpgrades(rawPlayerUnits, upgradeMapping);
    // const opponentUnitsWithUpgrades = attachUpgrades(rawOpponentUnits, upgradeMapping);

    // attach capturedCards to the unit cards
    const playerCharacters = playerCards?.filter((card: ICardData) => card.type === 'character') // attachCapturedCards(playerUnitsWithUpgrades, allCapturedCards);
    const playerItems = playerCards?.filter((card: ICardData) => card.type === 'item')
    const opponentCharacters = opponentCards?.filter((card: ICardData) => card.type === 'character') // attachCapturedCards(opponentUnitsWithUpgrades, allCapturedCards);
    const opponentItems = opponentCards?.filter((card: ICardData) => card.type === 'item') // fakeItems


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
                    if (removedCard) {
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
            }, 500); // 5000ms fade-out duration
        }
        else {
            setPrevPlayerCharacters(playerCharacters || []);
            setPrevPlayerItems(playerItems || []);
            setPrevOpponentCharacters(opponentCharacters || []);
            setPrevOpponentItems(opponentItems || []);
        }
    }, [playerCharacters, playerItems, opponentCharacters, opponentItems]);

    // Portrait mode grid configuration -- far less here as we are dealing with
    // one set of breakpoints (we don't have landscape ones.. yet)
    const portraitGridTemplateColumns = {
        xs: 'repeat(8, minmax(3.5rem, 5.5rem))',
        // sm: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphoneSE: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphone12: 'repeat(3, minmax(3.5rem, 5rem))',
        md: 'repeat(8, minmax(3.5rem, 5.5em))',
        // iphone14max: 'repeat(3, minmax(1rem, 5rem))',
        // ipadMini: 'repeat(3, minmax(3.5rem, 5.5rem))',
        // ipadAir: 'repeat(3, minmax(3.5rem, 6rem))',
        lg: 'repeat(8, minmax(3.5rem, 6rem))',
        // ipadPro: 'repeat(3, minmax(3.5rem, 7rem))',
        // xl: 'repeat(5, minmax(3.5rem, 7rem))',
        // xxl: 'repeat(6, minmax(3.5rem, 7rem))',
        // xxxl: 'repeat(10, minmax(3.5rem, 7rem))'
    };

    // Landscape mode grid configuration
    const landscapeGridTemplateColumns = {
        xs: 'repeat(10, minmax(3.0rem, 5.5rem))',
        // sm: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphoneSE: 'repeat(3, minmax(0.5rem, 5rem))',
        // iphone12: 'repeat(3, minmax(3.5rem, 5rem))',
        // md: 'repeat(3, minmax(3.5rem, 5.5em))',
        // iphone14max: 'repeat(3, minmax(1rem, 5rem))',
        ipadMini: 'repeat(10, minmax(3.5rem, 5.5rem))',
        // ipadAir: 'repeat(3, minmax(3.5rem, 6rem))',
        lg: 'repeat(4, minmax(3.5rem, 6rem))',
        ipadPro: 'repeat(10, minmax(3.5rem, 7rem))',
        xl: 'repeat(5, minmax(3.5rem, 7rem))',
        xxl: 'repeat(6, minmax(3.5rem, 7rem))',
        xxxl: 'repeat(10, minmax(3.5rem, 7rem))'
    };

    // Use appropriate grid template based on orientation
    const responsiveGridTemplateColumns = isPortrait ? portraitGridTemplateColumns : landscapeGridTemplateColumns;

    const styles = {
        mainBoxStyle: {
            position: 'relative',
            height: '100%',
            width: '100%',
            padding: '1.5rem 1rem',
            overflow: 'hidden',
        },
        containerStyle: {
            ...debugBorder('green'),
            height: '100%',
            justifyContent: 'space-between',
            display: 'flex',
            flexDirection: 'column',
        },
        opponentGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            height: '50%',
            marginBottom: '1rem',
        },
        opponentCharactersColumnStyle: {
            flex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'flex-start',
            gap: '1rem',
            justifyContent: 'flex-start',
        },
        opponentItemsColumnStyle: {
            flex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'flex-start',
            gap: '1rem',
            justifyContent: 'flex-end',
        },
        // opponentCharactersGridStyle: {
        //     ...debugBorder('red'),
        //     display: 'grid',
        //     gap: 'clamp(2px, .5vw, 10px)',
        //     direction: 'ltr',
        //     gridTemplateColumns: responsiveGridTemplateColumns,
        //     alignContent: 'start',
        //     justifyContent: 'start',
        // },
        // opponentItemsGridStyle: {
        //     ...debugBorder('red'),
        //     display: 'grid',
        //     gap: 'clamp(2px, .5vw, 10px)',
        //     direction: 'rtl',
        //     gridTemplateColumns: responsiveGridTemplateColumns,
        //     alignContent: 'start',
        //     justifyContent: 'start',
        // },
        playerGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            height: '50%',
            marginTop: '1rem',
        },
        playerCharactersColumnStyle: {
            flex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'flex-start',
            gap: '1rem',
            justifyContent: 'flex-start',
        },
        playerItemsColumnStyle: {
            flex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'flex-start',
            gap: '1rem',
            justifyContent: 'flex-end',
        },
        // playerCharactersGridStyle: {
        //     ...debugBorder('blue'),
        //     display: 'grid',
        //     gap: 'clamp(5px, .5vw, 10px)',
        //     direction: 'ltr',
        //     gridTemplateColumns: responsiveGridTemplateColumns,
        //     alignContent: 'end',
        //     justifyContent: 'start',
        // },
        // playerItemsGridStyle: {
        //     ...debugBorder('blue'),
        //     display: 'grid',
        //     gap: 'clamp(5px, .5vw, 10px)',
        //     direction: 'rtl',
        //     gridTemplateColumns: responsiveGridTemplateColumns,
        //     alignContent: 'end',
        //     justifyContent: 'start',
        // },
    };

    return (
        <Box sx={styles.mainBoxStyle}>
            <Grid direction="column" sx={styles.containerStyle}>
                <Box sx={styles.opponentGridStyle}>
                    {prevOpponentCharacters.length > 0 && <Box sx={styles.opponentCharactersColumnStyle}>
                        {prevOpponentCharacters.map((card: ICardData) => (
                            <Box key={card.uuid}>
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
                    {prevOpponentItems.length > 0 && <Box sx={styles.opponentItemsColumnStyle}>
                        {prevOpponentItems.map((card: ICardData) => (
                            <Box key={card.uuid}>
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
                <Box sx={styles.playerGridStyle}>
                    {prevPlayerCharacters.length > 0 && <Box sx={styles.playerCharactersColumnStyle}>
                        {prevPlayerCharacters.map((card: ICardData) => (
                            <Box key={card.uuid} >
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
                    {prevPlayerItems.length > 0 && <Box sx={styles.playerItemsColumnStyle}>
                        {prevPlayerItems.map((card: ICardData) => (
                            <Box key={card.uuid} >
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
            </Grid>
            
            {/* Temporary test button for fade-out */}
            <button
                onClick={() => {
                    console.log('Testing fade-out effect');
                    if (playerCharacters && playerCharacters.length > 0) {
                        const testCard = playerCharacters[0];
                        console.log('Adding test card to fading:', testCard.uuid);
                        setFadingCards(prev => {
                            const newMap = new Map(prev);
                            newMap.set(testCard.uuid, testCard);
                            return newMap;
                        });
                        
                        // Remove after animation
                        setTimeout(() => {
                            setFadingCards(prev => {
                                const newMap = new Map(prev);
                                newMap.delete(testCard.uuid);
                                return newMap;
                            });
                        }, 500);
                    }
                }}
                style={{
                    position: 'fixed',
                    top: '10px',
                    right: '10px',
                    zIndex: 2000,
                    padding: '8px 16px',
                    backgroundColor: 'blue',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                }}
            >
                TEST FADE
            </button>
            
            {/* Show BreakpointOverlay when enabled in environment variables */}
            {isBreakpointOverlayEnabled() && <BreakpointOverlay />}
        </Box>
    );
};

export default PlayBoard;