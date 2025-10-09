import React from 'react';
import { Card, Box, Typography, Popover, PopoverOrigin, IconButton } from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
// import { IDeckData } from '@/app/_utils/fetchDeckData';
import { IDeckDetailedData } from '../../_sharedcomponents/Cards/CardTypes';
import { IDeckCard } from '@/app/_utils/fetchDeckData';

interface DeckComponentProps {
    mainDeck: IDeckDetailedData | undefined
}

const DeckComponent: React.FC<DeckComponentProps> = ({
    mainDeck
}) => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [minimizedSections, setMinimizedSections] = React.useState<Record<string, boolean>>({});
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');

        if (!imageUrl) return;

        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
        }, 500);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    const toggleSection = (type: string) => {
        setMinimizedSections(prev => ({
            ...prev,
            [type]: !prev[type]
        }));
    };

    const popoverConfig = (): { anchorOrigin: PopoverOrigin, transformOrigin: PopoverOrigin } => {
        return {
            anchorOrigin:{
                vertical: 'center',
                horizontal: -5,
            },
            transformOrigin: {
                vertical: 'center',
                horizontal: 'right',
            } };
    }

    // ------------------------STYLES------------------------//
    const styles = {
        cardStyle: {
            borderRadius: '1.1em',
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'transparent',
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
        },
        deckSizeTextStyle: {
            fontSize: '2em',
            fontWeight: '400',
            color: 'white',
            mr: '.6em',
        },
        dividerStyle: {
            backgroundColor: '#fff',
            mt: '.5vh',
            mb: '0.5vh',
            alignSelf: 'center',
            height: '1px',
        },
        scrollableBoxStyleSideboard: {
        },
        scrollableBoxStyle: {
        },
        mainContainerStyle: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1em',
            p: '1em',
            textWrap: 'wrap',
        },
        cardPreview: {
            borderRadius: '.38em',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '1 / 1.4',
            width: '16rem',
        },
        styleCard: {
            borderRadius: '0.5rem',
            position: 'relative',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '.718',
            width: '100%',
            border: '2px solid transparent',
            boxSizing: 'border-box',
        },
        cardContainer: {
            backgroundColor: 'black',
            borderRadius: '0.5rem',
            width: '8rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
        },
        counterIcon: {
            position: 'absolute',
            width: '2.2rem',
            aspectRatio: '1 / 1',
            display: 'flex',
            bottom: '-5px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'white',
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            '&::before': {
                content: '""',
                position: 'absolute',
                top: '2px',
                left: '2px',
                right: '2px',
                bottom: '2px',
                backgroundColor: 'black',
                clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                zIndex: -1,
            },
        },
        numberFont: {
            fontSize: '1.5em',
            fontWeight: '700',
            textShadow: '0px 0px 3px black',
            display: 'flex',          
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%', 
            color: 'white',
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
    }

    // Calculate the total counts from the decks.
    const deckCount = mainDeck?.deck.deckJSON.reduce(
        (sum: number, item: { count: number }) => sum + (item.count || 0),
        0
    ) ?? 0;

    // Group cards by type
    const groupCardsByType = (cards: IDeckCard[]) => {
        const grouped = cards.reduce((acc, card) => {
            const type = card.type.toLowerCase();
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(card);
            return acc;
        }, {} as Record<string, IDeckCard[]>);

        // Sort cards within each type by name
        Object.keys(grouped).forEach(type => {
            grouped[type].sort((a, b) => a.internal_name.localeCompare(b.internal_name));
        });

        return grouped;
    };

    const groupedCards = mainDeck?.deck.deckJSON ? groupCardsByType(mainDeck.deck.deckJSON) : {};
    
    // Define the order of card types to display
    const cardTypeOrder = ['character','action', 'item', 'song', 'location'];
    
    // Filter to only show the types we want and that exist in the deck
    const orderedTypes = cardTypeOrder.filter(type => groupedCards[type] && groupedCards[type].length > 0);

    return (
        <Box sx={{ width:'100%', height:'100%' }}>
            <Card sx={styles.cardStyle}>
                <Box sx={styles.headerBoxStyle}>
                    <Typography sx={styles.titleTextStyle}>Your Deck</Typography>
                    <Typography sx={styles.deckSizeTextStyle}>
                        ({deckCount} cards)
                    </Typography>
                </Box>
                <Box
                    sx={styles.scrollableBoxStyle}
                >
                    <Box sx={styles.mainContainerStyle}>
                        {orderedTypes.map((type) => (
                            <Box key={type} sx={styles.typeSection}>
                                <Box 
                                    sx={styles.typeHeader}
                                    onClick={() => toggleSection(type)}
                                >
                                    <Box sx={styles.typeHeaderContent}>
                                        <Typography>
                                            {type}s ({groupedCards[type].reduce((sum, card) => sum + card.count, 0)})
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
                                        {groupedCards[type].map((card) => (
                                            <Box sx={styles.cardContainer} key={card.id}>
                                                <Box
                                                    key={card.id}
                                                    sx={{ ...styles.styleCard, backgroundImage:`url(${s3CardImageURL(card)})` }}
                                                    onMouseEnter={handlePreviewOpen}
                                                    onMouseLeave={handlePreviewClose}
                                                    data-card-url={s3CardImageURL(card)}
                                                />
                                                <Box sx={styles.counterIcon}>
                                                    <Typography sx={styles.numberFont}>
                                                        {card.count}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        ))}
                    </Box>
                    <Popover
                        id="mouse-over-popover"
                        sx={{ pointerEvents: 'none' }}
                        open={open}
                        anchorEl={anchorElement}
                        onClose={handlePreviewClose}
                        disableRestoreFocus
                        slotProps={{ paper: { sx: { backgroundColor: 'transparent' } } }}
                        {...popoverConfig()}
                    >
                        <Box sx={{ ...styles.cardPreview, backgroundImage: previewImage }} />
                    </Popover>
                </Box>
                {mainDeck && (
                    <>
                        <Box
                            sx={styles.scrollableBoxStyleSideboard}
                        >
                            <Popover
                                id="mouse-over-popover"
                                sx={{ pointerEvents: 'none' }}
                                open={open}
                                anchorEl={anchorElement}
                                onClose={handlePreviewClose}
                                disableRestoreFocus
                                slotProps={{ paper: { sx: { backgroundColor: 'transparent' } } }}
                                {...popoverConfig()}
                            >
                                <Box sx={{ ...styles.cardPreview, backgroundImage: previewImage }} />
                            </Popover>
                        </Box>
                    </>
                )}
            </Card>
        </Box>
    );
};

export default DeckComponent;