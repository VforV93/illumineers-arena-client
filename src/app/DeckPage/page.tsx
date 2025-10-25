'use client';
import { Box, MenuItem, Typography } from '@mui/material';
import React, { ChangeEvent, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'
import Grid from '@mui/material/Grid2';
import StyledTextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { IDeckData } from '@/app/_utils/fetchDeckData';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import AddDeckDialog from '@/app/_components/_sharedcomponents/DeckPage/AddDeckDialog';
import ConfirmationDialog from '@/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog';
import { CardStyle, DisplayDeck } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import Image from 'next/image';
import {
    deleteDecks,
    removeDeckFromLocalStorage,
    retrieveDecksForUser,
    toggleFavouriteDeck,
    updateDeckFavoriteInLocalStorage,
} from '@/app/_utils/DeckStorageUtils';
import { useUser } from '@/app/_contexts/User.context';
import { useSession } from 'next-auth/react';
import DeckScrollableBox from '../_components/DeckPage/DeckComponent/DeckScrollableBox';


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
const STRUCTURED_DECK_GROUP = 'structure deck';

const DeckPage: React.FC = () => {
    const [sortBy, setSortBy] = useState<string>('Favourites');
    const [userDecks, setUserDecks] = useState<DisplayDeck[]>([]);
    const [structuredDecks, setStructuredDecks] = useState<DisplayDeck[]>([]);
    const [addDeckDialogOpen, setAddDeckDialogOpen] = useState<boolean>(false);
    const [selectedDecks, setSelectedDecks] = useState<string[]>([]); // Track selected decks
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
    const [ConfirmationDialogMessage, setConfirmationDialogMessage] = useState<string>('');
    const router = useRouter();
    const { data: session } = useSession(); // Get session from next-auth
    const { user } = useUser();

    // Load decks from localStorage on component mount
    useEffect(() => {
        fetchDecks();
    }, [user]);

    const setDecks = (decks: DisplayDeck[]) => {
        setUserDecks(decks.filter(deck => !deck.isStructuredDeck));
        setStructuredDecks(decks.filter(deck => deck.isStructuredDeck));
    }
    // Function to load decks from localStorage and server
    const fetchDecks = async () => {
        try {
            // Call the loadDecks function and await the result
            await retrieveDecksForUser(session?.user, user, { format: 'display', setDecks: setDecks });
        } catch (error) {
            alert('Server error when fetching decks');
            console.error('Error fetching decks:', error);
        }
    };

    // sort function
    const sortDecks = (sort: string) => {
        const sortedDecks = [...userDecks, ...structuredDecks];

        switch (sort) {
            case 'Favourites':
                sortedDecks.sort((a, b) => {
                    // Favourite decks first
                    if (a.favourite && !b.favourite) return -1;
                    if (!a.favourite && b.favourite) return 1;
                    // Then sort by name
                    return a.metadata.name.localeCompare(b.metadata.name);
                });
                break;

            case 'Name':
                sortedDecks.sort((a, b) => {
                    // Alphabetically by name
                    return a.metadata.name.localeCompare(b.metadata.name);
                });
                break;

            default:
                // Default to favourites first if sort option is unrecognized
                sortedDecks.sort((a, b) => {
                    if (a.favourite && !b.favourite) return -1;
                    if (!a.favourite && b.favourite) return 1;
                    return 0;
                });
        }
        setDecks(sortedDecks);
    };

    const handleBackButton = () => {
        router.push('/');
    };

    // Handle successful deck addition
    const handleAddDeckSuccess = (deckData: IDeckData, deckLink: string) => {
        const newDeck: DisplayDeck = {
            deckID: deckData.deckID,
            metadata: { name: deckData.metadata?.name || 'Untitled Deck' },
            favourite: false,
            source: deckData.deckSource,
            deckJSON: deckData.deck,
            isStructuredDeck: false,
            // deckList: deckData.deckList,
            ink_colors: [...new Set(deckData.deck.map(card => card.ink_colors).flat())]
        };

        // Add the new deck and re-sort to maintain favorites first
        setUserDecks(prevDecks => {
            if (prevDecks.some(deck => deck.deckID === newDeck.deckID)) return prevDecks;

            const updatedDecks = [...prevDecks, newDeck];
            return updatedDecks.sort((a, b) => {
                if (a.favourite && !b.favourite) return -1;
                if (!a.favourite && b.favourite) return 1;
                return 0;
            });
        });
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
    const toggleFavorite = async (deckId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        // we call the response
        const deckFav = !userDecks.find((deck) => deck.deckID === deckId)?.favourite;
        try {
            if (user) {
                await toggleFavouriteDeck(deckId, deckFav, user)
            } else {
                updateDeckFavoriteInLocalStorage(deckId)
            }
            // Update in state and resort
            const updatedDecks = userDecks.map(deck =>
                deck.deckID === deckId
                    ? { ...deck, favourite: deckFav }
                    : deck
            );

            // Re-sort to ensure favorites appear first
            const sortedDecks = [...updatedDecks].sort((a, b) => {
                if (a.favourite && !b.favourite) return -1;
                if (!a.favourite && b.favourite) return 1;
                return 0;
            });

            setUserDecks(sortedDecks);
        } catch (error) {
            alert('There was an error when toggling favorite.');
            console.log(error)
        }
    };

    // Open delete confirmation dialog
    const openDeleteDialog = () => {
        if (selectedDecks.length > 0) {
            setConfirmationDialogMessage(`Are you sure you want to delete ${selectedDecks.length} deck${selectedDecks.length > 1 ? 's' : ''}? This action cannot be undone.`)
            setDeleteDialogOpen(true);
        }
    };

    // Delete selected decks
    const handleDeleteSelectedDecks = async () => {
        // Delete each selected deck from localStorage
        try {
            if (user) {
                const deckLinks = await deleteDecks(selectedDecks, user);
                deckLinks.forEach(removeDeckFromLocalStorage);
            } else {
                selectedDecks.forEach(removeDeckFromLocalStorage);
            }
            // Update deck list in state
            setUserDecks(prevDecks => prevDecks.filter(deck => !selectedDecks.includes(deck.deckID)));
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
        sortDecks(e.target.value);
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
        deckContainer: (isSelected: boolean, inkColors: string[] = []) => {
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
                    {/* <Box sx={styles.addNewDeck}>
                        <PreferenceButton variant={'standard'} text={'Add New Deck'} buttonFnc={() => setAddDeckDialogOpen(true)}/>
                    </Box> */}
                </Box>
                {/* <Box>
                    <PreferenceButton
                        variant={'concede'}
                        text={'Delete deck(s)'}
                        buttonFnc={openDeleteDialog}
                        disabled={selectedDecks.length === 0}
                    />
                </Box> */}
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
                                {decks.length > 0 ? (
                                    decks.map((deck: DisplayDeck) => {
                                        const isSelected = selectedDecks.includes(deck.deckID);
                                        return (
                                            <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }}
                                                key={deck.deckID}
                                                sx={styles.deckContainer(isSelected, deck.ink_colors)}
                                            // onClick={() => toggleDeckSelection(deck.deckID)}
                                            >
                                                <Box sx={styles.innerContainer(isSelected)}>
                                                    {/* Header with deck name and stats */}
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                                        <Typography
                                                            variant="h6"
                                                            sx={{
                                                                fontWeight: 'bold',
                                                                color: 'white',
                                                                flex: 1,
                                                                mr: 1,
                                                                ml: 1,
                                                                fontSize: '1.5rem',
                                                            }}
                                                        >
                                                            {deck.metadata.name}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            {/* Card count icon */}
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
                                                                <span style={{ marginRight: '4px' }}>{deck.deckJSON.reduce((sum: number, card: { count: number }) => sum + (card.count || 0), 0)}</span>
                                                            </Box>
                                                            {/* Favorite button */}
                                                            {/* <Box
                                                component="span"
                                                sx={styles.favoriteIcon}
                                                onClick={(e) => toggleFavorite(deck.deckID, e)}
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