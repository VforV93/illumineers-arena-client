import React from 'react';
import { Card, Box, Typography } from '@mui/material';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import PreviewCard from '../../_sharedcomponents/Cards/PreviewCard';
import { s3URLByCard } from '@/app/_utils/s3Utils';
import DeckScrollableBox from '../../DeckPage/DeckComponent/DeckScrollableBox';

const Deck: React.FC = () => {
    const { connectedPlayer, lobbyState } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;

    const notImplementedList = connectedUser?.unimplementedCards ?? [];
    const isCardNotImplemented = (cardId: string | undefined) =>
        notImplementedList.some((item: ICardData) => item.id === cardId);
    const hasUnimplementedCards = (notImplementedList.length ?? 0) > 0;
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
    };

    return (
        <Box sx={{ width: '100%', height: '100%' }}>
            <Card sx={styles.cardStyle}>
                <Box sx={styles.headerBoxStyle}>
                    <Typography sx={styles.titleTextStyle}>Your Deck</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: '1em' }}>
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
                {hasUnimplementedCards && (
                    <Box
                        sx={{
                            mt: 1,
                            mx: '1em',
                            mb: 1.5,
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1,
                            p: 1,
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 193, 7, 0.08)',
                            border: '1px solid rgba(255, 193, 7, 0.6)',
                        }}
                    >
                        <Box
                            sx={{
                                width: 24,
                                height: 24,
                                flexShrink: 0,
                                backgroundImage: 'url(/not-implemented.svg)',
                                backgroundSize: 'contain',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center',
                                mt: '2px',
                            }}
                        />
                        <Typography variant="body2" sx={{ color: '#FFE082' }}>
                            Some cards in your selected deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games.
                            <br />
                            Join our Discord if you want to request specific cards to be implemented.
                        </Typography>
                    </Box>
                )}
                {allOrderedTypes.length > 0 ? (
                    <DeckScrollableBox
                        groups={allOrderedTypes}
                        styles={{
                            mainContainerStyle: styles.mainContainerStyle,
                        }}
                        groupCount={(group: string) => groupedCards[group].reduce((sum, card) => sum + (card.count || 1), 0)}
                        renderContent={(type: string) => (
                            <>
                                {groupedCards[type].map((card: ICardData) => (
                                    <PreviewCard
                                        type={card.type}
                                        key={card.id}
                                        count={card.count ?? 0}
                                        notImplemented={isCardNotImplemented(card.id)}
                                        url={s3URLByCard(card)}
                                    />
                                ))}
                            </>
                        )}
                    />
                ) : (
                    // Fallback: show all cards without grouping if no types match
                    <Box sx={styles.mainContainerStyle}>
                        {sortedUserMain.map((card: ICardData) => (
                            <PreviewCard
                                type={card.type}
                                key={card.id}
                                count={card.count ?? 0}
                                notImplemented={isCardNotImplemented(card.id)}
                                url={s3URLByCard(card)}
                            />
                        ))}
                    </Box>
                )}
            </Card>
        </Box>
    );
};

export default Deck;