import React from 'react';
import { Card, Box, Typography, IconButton } from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import { CardStyle, ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';

const Deck: React.FC = () => {
    const { connectedPlayer, lobbyState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const [minimizedSections, setMinimizedSections] = React.useState<Record<string, boolean>>({});

    const notImplementedList = connectedUser?.unimplementedCards ?? [];
    const isCardNotImplemented = (cardId: string | undefined) =>
        notImplementedList.some((item:ICardData) => item.id === cardId);
    // set decks for connectedUser
    const userMain = connectedUser?.deck?.deck ?? []

    // sort main deck by card cost ascending
    const sortedUserMain = [...userMain].sort((a: { cost: number }, b: { cost: number }) => a.cost - b.cost);

    // Group cards by type
    const groupCardsByType = (cards: ICardData[]) => {
        const grouped = cards.reduce((acc, card) => {
            const type = card.type?.toLowerCase() || 'unknown';
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(card);
            return acc;
        }, {} as Record<string, ICardData[]>);

        // Sort cards within each type by cost, then by name
        Object.keys(grouped).forEach(type => {
            grouped[type].sort((a, b) => {
                if (a.cost !== b.cost) {
                    return (a.cost || 0) - (b.cost || 0);
                }
                return (a.name || '').localeCompare(b.name || '');
            });
        });

        return grouped;
    };

    const groupedCards = groupCardsByType(sortedUserMain);
    
    // Define the order of card types to display
    const cardTypeOrder = ['character', 'action', 'item', 'song', 'location'];
    
    // Filter to only show the types we want and that exist in the deck
    const orderedTypes = cardTypeOrder.filter(type => groupedCards[type] && groupedCards[type].length > 0);
    
    // Add any unknown types that aren't in our predefined list
    const unknownTypes = Object.keys(groupedCards).filter(type => !cardTypeOrder.includes(type) && groupedCards[type].length > 0);
    const allOrderedTypes = [...orderedTypes, ...unknownTypes];

    const toggleSection = (type: string) => {
        setMinimizedSections(prev => ({
            ...prev,
            [type]: !prev[type]
        }));
    };

    // Calculate the total counts
    const deckCount = userMain.reduce(
        (sum: number, item: { count: number; }) => sum + (item.count || 0),
        0
    ) ?? 0;

    // ------------------------STYLES------------------------//
    const styles = {
        cardStyle: {
            borderRadius: '1.1em',
            pt: '.8em',
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#00000080',
            backdropFilter: 'blur(30px)',
        },
        headerBoxStyle: {
            display: 'flex',
            height: '50px',
            width: '100%',
            justifyContent: 'space-between',
            position: 'sticky',
            top: '0',
            zIndex: 1,
        },
        titleTextStyle: {
            fontSize: '2em',
            fontWeight: 'bold',
            color: 'white',
            ml: '.6em',
        },
        deckSizeTextStyle: {
            fontSize: '2em',
            fontWeight: '400',
            color: 'white',
            mb: 0
        },
        dividerStyle: {
            backgroundColor: '#fff',
            mt: '.5vh',
            mb: '0.5vh',
            alignSelf: 'center',
            height: '1px',
        },
        cardWrapper: {
            width: {
                xs: '5rem',
                md: '6rem',
                xl: '6.8rem'
            }
        },
        mainContainerStyle: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1em',
            p: '1em',
            textWrap: 'wrap',
        },
        sideboardUnlimitedContainer: {
            display: 'flex',
            alignItems: 'center',
            mr: '.6em'
        },
        lineTypography: {
            fontSize: '1.8em',
            mr: '2px',
            mb: 0
        },
        infiniteSymbol: {
            fontSize: '1.6em',
            color: 'white',
            mt: '0.3rem'
        },
        typeHeader: {
            fontSize: '1em',
            fontWeight: 'bold',
            color: 'white',
            textTransform: 'capitalize',
            marginBottom: '0.5em',
            marginTop: '1em',
            paddingLeft: '0.5em',
            borderLeft: '4px solid #fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '4px',
            },
        },
        typeHeaderContent: {
            display: 'flex',
            alignItems: 'center',
            flex: 1,
        },
        typeSection: {
            marginBottom: '2em',
        },
    };

    return (
        <Box sx={{ width:'100%', height:'100%', overflowY: 'scroll' }}>
            <Card sx={styles.cardStyle}>
                <Box sx={styles.headerBoxStyle}>
                    <Typography sx={styles.titleTextStyle}>Your Deck</Typography>
                    <Box sx={{ display : 'flex', alignItems: 'center', mr: '1em' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', color: 'white', fontSize: '0.875rem' }}>
                            <Box
                                sx={{
                                    width: '45px',
                                    height: '45px',
                                    backgroundImage: 'url(/cards.svg)',
                                    backgroundSize: 'contain',
                                    backgroundRepeat: 'no-repeat',
                                    backgroundPosition: 'center',
                                    marginRight: '4px',
                                }}
                            />
                            <span style={{ marginRight: '4px', fontSize: '1.5rem' }}>{deckCount}</span>
                        </Box>
                    </Box>
                </Box>
                <Box sx={styles.mainContainerStyle}>
                    {allOrderedTypes.length > 0 ? (
                        allOrderedTypes.map((type) => (
                            <Box key={type} sx={styles.typeSection}>
                                <Box 
                                    sx={styles.typeHeader}
                                    onClick={() => toggleSection(type)}
                                >
                                    <Box sx={styles.typeHeaderContent}>
                                        <Typography>
                                            {type}s ({groupedCards[type].reduce((sum, card) => sum + (card.count || 1), 0)})
                                        </Typography>
                                    </Box>
                                    <IconButton 
                                        size="small" 
                                        sx={{ color: 'white', padding: '4px' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleSection(type);
                                        }}
                                    >
                                        {minimizedSections[type] ? <ExpandMore /> : <ExpandLess />}
                                    </IconButton>
                                </Box>
                                {!minimizedSections[type] && (
                                    <Box sx={styles.mainContainerStyle}>
                                        {groupedCards[type].map((card: ICardData) => (
                                            <Box key={card.id} sx={styles.cardWrapper}>
                                                <GameCard
                                                    key={card.id}
                                                    card={{ ...card, unimplemented: isCardNotImplemented(card.id) }}
                                                    cardStyle={CardStyle.Lobby}
                                                    disabled={connectedUser?.ready}
                                                />
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        ))
                    ) : (
                        // Fallback: show all cards without grouping if no types match
                        sortedUserMain.map((card: ICardData) => (
                            <Box key={card.id} sx={styles.cardWrapper}>
                                <GameCard
                                    key={card.id}
                                    card={{ ...card, unimplemented: isCardNotImplemented(card.id) }}
                                    cardStyle={CardStyle.Lobby}
                                    disabled={connectedUser?.ready}
                                />
                            </Box>
                        ))
                    )}
                </Box>
            </Card>
        </Box>
    );
};

export default Deck;