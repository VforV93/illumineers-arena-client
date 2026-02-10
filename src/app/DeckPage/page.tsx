'use client';
import { Box, MenuItem, Typography, CircularProgress } from '@mui/material';
import React, { ChangeEvent, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'
import Grid from '@mui/material/Grid';
import StyledextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { IDeckData } from '@/app/_hooks/data/cards';
import AddDeckDialog from '@/app/_components/_sharedcomponents/DeckPage/AddDeckDialog';
import ConfirmationDialog from '@/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog';
import { DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import DeckScrollableBox from '../_components/DeckPage/DeckComponent/DeckScrollableBox';
import { useDecksQuery } from '@/app/_hooks/queries';
import { BlackTooltip } from '../_components/_sharedcomponents/Cards/BlackTooltip';


const sortByOptions: string[] = [
    'Favourites',
    'Deck Builder',
    'Name'
];

const inkColorMap = {
    sapphire: '#0389c3',
    steel: '#9fa9b3',
    amber: '#f4b300',
    amethyst: '#80387b',
    emerald: '#298a34',
    ruby: '#d2092f',
}

const CUSTOM_DECK_GROUP = 'Custom deck';
const STRUCTURED_DECK_GROUP = 'built-in deck';

type DeckGroup = typeof CUSTOM_DECK_GROUP | typeof STRUCTURED_DECK_GROUP;

// Simple component with CSS-based scrolling (no animations, just transform)
const ScrollableTitle: React.FC<{ children: string }> = ({ children }) => {
    const textRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseEnter = () => {
        if (textRef.current && containerRef.current) {
            // First, set width to max-content to get the actual text width
            textRef.current.style.width = 'max-content';
            const textWidth = textRef.current.offsetWidth + 10;
            const containerWidth = containerRef.current.offsetWidth;

            // Only scroll if text is wider than container
            if (textWidth > containerWidth) {
                // Calculate exact pixel value: move left by (textWidth - containerWidth)
                const scrollAmount = containerWidth - textWidth;
                const scrollDistance = Math.abs(scrollAmount); // Distance to travel

                // Constant speed: 30 pixels per second
                const speedPixelsPerSecond = 30;
                const duration = scrollDistance / speedPixelsPerSecond;

                textRef.current.style.transition = `transform ${duration}s linear`;
                textRef.current.style.transform = `translateX(${scrollAmount}px)`;
                textRef.current.style.textOverflow = 'clip';
            } else {
                // Reset width if text doesn't overflow
                textRef.current.style.width = '';
            }
        }
    };

    const handleMouseLeave = () => {
        if (textRef.current) {
            textRef.current.style.transition = 'none';
            textRef.current.style.transform = 'translateX(0)';
            textRef.current.style.width = '';
            textRef.current.style.textOverflow = 'ellipsis';
        }
    };

    return (
        <Box
            ref={containerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            sx={{
                flex: 1,
                mr: 1,
                ml: 1,
                position: 'relative',
                maxWidth: '400px',
                overflow: 'hidden',
            }}
        >
            <Typography
                ref={textRef}
                variant="h6"
                sx={{
                    fontWeight: 'bold',
                    color: 'white',
                    fontSize: '1.5rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    display: 'block',
                    transform: 'translateX(0)',
                }}
            >
                {children}
            </Typography>
        </Box>
    );
};

const DeckPage: React.FC = () => {
    const [sortBy, setSortBy] = useState<string>('Favourites');
    // const [userDecks, setUserDecks] = useState<DisplayDeck[]>([]);
    // const [structuredDecks, setStructuredDecks] = useState<DisplayDeck[]>([]);
    const [addDeckDialogOpen, setAddDeckDialogOpen] = useState<boolean>(false);
    const [selectedDecks, setSelectedDecks] = useState<string[]>([]); // Track selected decks
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
    const [ConfirmationDialogMessage, setConfirmationDialogMessage] = useState<string>('');
    const router = useRouter();
    // const { user } = useUser();

    // Use TanStack Query to fetch decks and deck mutations
    const {
        userDecks,
        structuredDecks,
        isLoading,
        deleteDecks,
        toggleFavorite,
        error: decksError,
    } = useDecksQuery({ format: 'display', sortBy });

    // Handle fetch errors
    useEffect(() => {
        if (decksError) {
            alert('Server error when fetching decks');
        }
    }, [decksError]);


    const handleBackButton = () => {
        router.push('/');
    };

    // Handle successful deck addition
    const handleAddDeckSuccess = (_deckData: IDeckData) => {
        // Deck is already saved by AddDeckDialog; decks will be refreshed via query mechanisms
    };

    // Handler to navigate to the deck subpage using the deck's id
    const handleViewDeck = (deckId: string) => {
        router.push(`/DeckPage/${deckId}`);
    };

    const handleRedirect = (deckLink: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (deckLink) {
            window.open(deckLink, '_blank');
        }
    }

    // Handle deck selection
    const toggleDeckSelection = (deckId: string) => {
        setSelectedDecks(prevSelected => {
            // Check if the deck is already selected
            if (prevSelected.includes(deckId)) {
                // Remove from selection
                return prevSelected.filter(id => id !== deckId);
            } else {
                // Add to selection
                return [...prevSelected, deckId];
            }
        });
    };

    // Toggle favorite status for a deck
    // const handleToggleFavoriteClick = async (deckId: string, e: React.MouseEvent) => {
    //     e.stopPropagation();
    //     // we call the response
    //     const deckFav = !userDecks.find((deck) => deck.deckID === deckId)?.favourite;
    //     try {
    //         await toggleFavorite(deckId, deckFav);
    //     } catch (error) {
    //         alert('There was an error when toggling favorite.');
    //         console.log(error)
    //     }
    // };

    // Open delete confirmation dialog
    const openDeleteDialog = () => {
        if (selectedDecks.length > 0) {
            setConfirmationDialogMessage(`Are you sure you want to delete ${selectedDecks.length} deck${selectedDecks.length > 1 ? 's' : ''}? This action cannot be undone.`)
            setDeleteDialogOpen(true);
        }
    };

    // Delete selected decks
    const handleDeleteSelectedDecks = async () => {
        try {
            await deleteDecks(selectedDecks);
            // Reset selection
            setSelectedDecks([]);
        } catch (error) {
            console.log(error);
            setConfirmationDialogMessage('There was an error when deleting decks. Please try again later. ' + error);
        }
        // Close dialog
        setDeleteDialogOpen(false);
    };

    // Handle sort option change
    const handleSortChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSortBy(e.target.value);
        // Sorting is now handled by the hook, so we just update the state
        // The hook will automatically re-sort when sortBy changes
    };

    // ----------------------Styles-----------------------------//
    const styles = {
        header: {
            width: '100%',
            flexDirection: 'row',
            display: 'flex',
            justifyContent: 'space-between',
        },
        sortBy: {
            minWidth: '100px'
        },
        sortByContainer: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
        },
        dropdown: {
            maxWidth: '10rem',
        },
        deckContainer: (isSelected: boolean, inkColors: string[] = [], type: DeckGroup) => {
            // Create gradient from all ink colors in the array
            let backgroundGradient = '#203442'; // Default fallback

            if (inkColors.length > 0) {
                const gradientColors = inkColors.sort().map(color => {
                    const hexColor = inkColorMap[color as keyof typeof inkColorMap];
                    return hexColor ? hexColor : inkColorMap.steel;
                });

                if (gradientColors.length === 1) {
                    backgroundGradient = gradientColors[0];
                } else {
                    // Create linear gradient with all colors
                    const gradientStops = gradientColors.map((color, index) => {
                        const percentage = (index / (gradientColors.length - 1)) * 100;
                        return `${color} ${percentage}%`;
                    }).join(', ');

                    backgroundGradient = `linear-gradient(90deg, ${gradientStops})`;
                }
            }

            return {
                background: backgroundGradient,
                width: '100%',
                height: '100%',
                borderRadius: '8px',
                padding: '4px',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid ' + (isSelected ? ' rgba(255,255,255,0.7)' : '#374151'),
                // cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.2s ease-in-out',
                cursor: type === CUSTOM_DECK_GROUP ? 'pointer' : 'default',
            };
        },
        innerContainer: (isSelected: boolean) => ({
            border: '1px solid' + (isSelected ? ' rgba(255,255,255,0.7)' : '#374151'),
            borderBottom: 'none',
            backgroundColor: isSelected ? 'rgba(1, 8, 46, 0.5)' : 'rgba(0,0,0,0.2)',
            borderRadius: '6px',
            padding: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
        }),
        gridContainer: {
            overflowY: 'auto',
            maxHeight: '84%',
        },
        CardSetContainerStyle: {
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            width: '15.2rem',
            height: '12.1rem'
        },
        parentBoxStyling: {
            position: 'absolute',
        },
        deckMetaContainer: {
            display: 'flex',
            flexDirection: 'column',
            width: 'calc(45% - 5px)',
            height: '100%',
            justifyContent: 'space-between',
        },
        deckTitle: {
            mt: '14%',
        },
        viewDeckButton: {
            display: 'flex',
            marginBottom: '7%',
            gap: '0.5rem',
            width: 'fit-content',
            alignItems: 'center',
        },
        unimplementedIcon: {
            width: 24,
            height: 24,
            flexShrink: 0,
            backgroundImage: 'url(/not-implemented.svg)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            cursor: 'default',
        },
        favoriteIcon: {
            fontSize: '20px',
            color: 'gold',
            cursor: 'pointer',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: 'rgba(0,0,0,0.3)',
            '&:hover': {
                backgroundColor: 'rgba(0,0,0,0.5)',
            },
        },
        deleteIcon: {
            position: 'absolute',
            top: '10px',
            right: '40px',
            fontSize: '20px',
            color: '#FF5555',
            cursor: 'pointer',
            zIndex: 10,
        },
        noDecksMessage: {
            color: 'white',
            width: '100%',
            textAlign: 'center',
            marginTop: '2rem',
        },
        addNewDeck: {
            width: '350px',
            ml: '40px'
        },
        selectionInfo: {
            color: 'white',
            margin: '0 20px',
        },
        // New style for the selection checkmark
        selectionCheckmark: {
            position: 'absolute',
            bottom: '0px',
            right: '0px',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: '#0071ff',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10,
            border: '1px solid white',
        },
        checkmarkSymbol: {
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
        },
        sourceTag: {
            padding: '4px 10px',
            borderRadius: '15px',
            fontSize: '0.75rem',
            fontWeight: '500',
            display: 'inline-block',
            marginTop: '8px',
            marginBottom: '12px',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            border: '1px solid',
            boxShadow: '0 0 5px',
            width: 'fit-content',
        },
        titleContainer: {
            width: '6rem',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            height: '7%',
            minHeight: '3rem',
        },
    };

    console.log(userDecks);

    return (
        <>
            <Box sx={styles.header}>
                <Box sx={styles.sortByContainer}>
                    <Box sx={styles.titleContainer}>
                        <PreferenceButton variant={'standard'} buttonFnc={handleBackButton} />
                    </Box>
                    {/* <Typography variant={'h3'} sx={styles.sortBy}>Sort by</Typography>
                    <StyledTextField
                        select
                        sx={styles.dropdown}
                        value={sortBy}
                        placeholder="Sort by"
                        onChange={handleSortChange}
                    >
                        {sortByOptions.map((sortOption) => (
                            <MenuItem key={sortOption} value={sortOption}>
                                {sortOption}
                            </MenuItem>
                        ))}
                    </StyledTextField> */}
                    <Box sx={styles.addNewDeck}>
                        <PreferenceButton variant={'standard'} text={'Add New Deck'} buttonFnc={() => setAddDeckDialogOpen(true)} />
                    </Box>
                </Box>
                <Box>
                    <PreferenceButton
                        variant={'concede'}
                        text={'Delete deck(s)'}
                        buttonFnc={openDeleteDialog}
                        disabled={selectedDecks.length === 0}
                    />
                </Box>
            </Box>

            <DeckScrollableBox
                groups={[STRUCTURED_DECK_GROUP, CUSTOM_DECK_GROUP]}
                styles={{
                    mainContainerStyle: styles.gridContainer,
                }}
                groupCount={(group: string) => ({ [STRUCTURED_DECK_GROUP]: structuredDecks, [CUSTOM_DECK_GROUP]: userDecks })[group]?.length ?? 0}
                renderContent={(type: string) => {
                    const decks = ({ [STRUCTURED_DECK_GROUP]: structuredDecks, [CUSTOM_DECK_GROUP]: userDecks })[type] || [];
                    return (
                        <>
                            <Grid container key={type} alignItems="center" spacing={1} sx={styles.gridContainer}>
                                {isLoading ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', minHeight: '110px' }}>
                                        <CircularProgress sx={{ color: 'white' }} />
                                    </Box>
                                ) : decks.length > 0 ? (
                                    decks.map((deck: DisplayDeck) => {
                                        const isSelected = selectedDecks.includes(deck.deckID);
                                        return (
                                            <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }}
                                                key={deck.deckID}
                                                sx={styles.deckContainer(isSelected, deck.ink_colors, type as DeckGroup)}
                                                onClick={() => type === CUSTOM_DECK_GROUP ? toggleDeckSelection(deck.deckID) : undefined}
                                            >
                                                <Box sx={styles.innerContainer(isSelected)}>
                                                    {/* Header with deck name and stats */}
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                                        <ScrollableTitle>
                                                            {deck.metadata.name}
                                                        </ScrollableTitle>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            {/* Card count icon */}
                                                            {deck.unimplementedCards && deck.unimplementedCards.length > 0 && (
                                                                <Box sx={{ display: 'flex', alignItems: 'center', color: 'white', fontSize: '0.875rem' }}>
                                                                    <BlackTooltip
                                                                        title="Some cards in this deck are not yet implemented and may not function properly in games."
                                                                        placement="top"
                                                                    >
                                                                        <Box sx={styles.unimplementedIcon} />
                                                                    </BlackTooltip>
                                                                </Box>
                                                            )}
                                                            <Box sx={{ display: 'flex', alignItems: 'center', color: 'white', fontSize: '0.875rem' }}>

                                                                <Box
                                                                    sx={{
                                                                        width: '24px',
                                                                        height: '24px',
                                                                        backgroundImage: 'url(/cards.svg)',
                                                                        backgroundSize: 'contain',
                                                                        backgroundRepeat: 'no-repeat',
                                                                        backgroundPosition: 'center',
                                                                        marginRight: '4px',
                                                                    }}
                                                                />
                                                                <span style={{ marginRight: '4px' }}>
                                                                    {deck.deckJSON.reduce((sum: number, card: { count: number }) => sum + (card.count || 0), 0)}
                                                                </span>

                                                            </Box>
                                                            {/* Favorite button */}
                                                            {/* <Box
                                                                component="span"
                                                                sx={styles.favoriteIcon}
                                                                onClick={(e) => handleToggleFavoriteClick(deck.deckID, e)}
                                                            >
                                                                {deck.favourite ? '★' : '☆'}
                                                            </Box> */}
                                                        </Box>
                                                    </Box>

                                                    {/* Ink colors section */}
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flex: 1 }}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            {deck.ink_colors.map((color, index) => (
                                                                <Box
                                                                    key={color}
                                                                    sx={{
                                                                        width: '45px',
                                                                        height: '45px',
                                                                        backgroundImage: 'url(/lorcana/inks/' + color + '.svg)',
                                                                        backgroundSize: 'contain',
                                                                        backgroundRepeat: 'no-repeat',
                                                                        backgroundPosition: 'center',
                                                                        marginLeft: index > 0 ? '-8px' : 0,
                                                                        zIndex: deck.ink_colors.length - index,
                                                                    }}
                                                                />
                                                            ))}
                                                        </Box>

                                                        {/* Price/Value section */}
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                            <Box sx={styles.viewDeckButton} onClick={(e) => e.stopPropagation()}>
                                                                <PreferenceButton
                                                                    variant="standard"
                                                                    text="View Deck"
                                                                    buttonFnc={() => handleViewDeck(deck.deckID)}
                                                                />
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                </Box>

                                                {/* Selection checkmark */}
                                                {isSelected && (
                                                    <Box sx={styles.selectionCheckmark}>
                                                        <Typography sx={styles.checkmarkSymbol}>✓</Typography>
                                                    </Box>
                                                )}
                                            </Grid>
                                        );
                                    })
                                ) : (
                                    <Typography variant="h3" sx={styles.noDecksMessage}>
                                        No {type} found. Add a deck to get started!
                                    </Typography>
                                )}
                            </Grid>
                        </>
                    );
                }}
            />

            {/* Dialogs */}
            <AddDeckDialog
                open={addDeckDialogOpen}
                onClose={() => setAddDeckDialogOpen(false)}
                onSuccess={handleAddDeckSuccess}
            />

            <ConfirmationDialog
                open={deleteDialogOpen}
                title="Delete Decks"
                message={ConfirmationDialogMessage}
                onCancel={() => setDeleteDialogOpen(false)}
                onConfirm={handleDeleteSelectedDecks}
                confirmButtonText="Delete"
                cancelButtonText="Cancel"
            />
        </>
    );
};

export default DeckPage;