'use client';
import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery, Button } from '@mui/material';
import Grid from '@mui/material/Grid';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { useCardVariantMapQuery, useVariantPreferences, useDeckQuery } from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { IDeckCard } from '@/app/_hooks/data/cards';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const params = useParams();
    const deckId = params?.DeckId as string;
    const { user } = useUser();
    // Variant map query
    const { data: variantMap = [], isLoading: variantMapLoading } = useCardVariantMapQuery(user?.role);

    // User's variant preferences (query + mutation)
    const { data: userVariantPreferences, saveVariantPreference: saveVariantPreferenceMutation } = useVariantPreferences(user?.role);

    // error handling
    const [errorModalOpen, setErrorModalOpen] = useState(false);

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // Edit mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedDeckCards, setEditedDeckCards] = useState<IDeckCard[]>([]);
    const [originalDeckCards, setOriginalDeckCards] = useState<IDeckCard[]>([]);

    // preview states
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    // Single-deck query for this page
    const {
        deck,
        isLoading: deckLoading,
        error: deckError,
    } = useDeckQuery(deckId);

    // Handle errors from the single-deck hook
    useEffect(() => {
        if (deckError) {
            setErrorModalOpen(true);
            if (deckError.includes('403')) {
                setDeckErrorDetails({
                    [DeckValidationFailureReason.DeckSetToPrivate]: true,
                });
            } else {
                setDeckErrorDetails('Couldn\'t import. Deck is invalid.');
            }
        }
    }, [deckError]);

    // Initialize edit state when deck loads
    useEffect(() => {
        if (deck?.deck.deckJSON) {
            setOriginalDeckCards([...deck.deck.deckJSON]);
            setEditedDeckCards([...deck.deck.deckJSON]);
        }
    }, [deck]);

    const handleBackButton = () => {
        router.push('/DeckPage');
    };

    const onCloseError = () => {
        setErrorModalOpen(false);
        router.push('/DeckPage');
    }

    const handleVariantChange = async (cardId: string, newVariantId: string, rarity: string) => {
        try {
            await saveVariantPreferenceMutation.mutateAsync({
                cardId,
                variantCardId: newVariantId,
                rarity,
            });
            // The mutation will automatically invalidate and refetch preferences
        } catch (error) {
            console.error('Failed to save variant preference:', error);
        }
    }

    const handleEditClick = () => {
        setIsEditMode(true);
    };

    const handleSaveClick = () => {
        // TODO: Implement API call to save the edited deck
        console.log('Saving deck changes:', editedDeckCards);
        // For now, just exit edit mode
        // You'll need to implement the actual save logic with your API
        setOriginalDeckCards([...editedDeckCards]);
        setIsEditMode(false);
    };

    const handleDiscardClick = () => {
        setEditedDeckCards([...originalDeckCards]);
        setIsEditMode(false);
    };

    const handleRemoveCard = (cardId: string) => {
        setEditedDeckCards(prev => prev.filter(card => card.id !== cardId));
    };

    const handleIncrementCard = (cardId: string) => {
        setEditedDeckCards(prev => prev.map(card => {
            if (card.id === cardId && card.count < 4) {
                return { ...card, count: card.count + 1 };
            }
            return card;
        }));
    };

    const handleDecrementCard = (cardId: string) => {
        setEditedDeckCards(prev => prev.map(card => {
            if (card.id === cardId && card.count > 1) {
                return { ...card, count: card.count - 1 };
            }
            return card;
        }));
    };

    const isSmallScreen = useMediaQuery('(max-width: 1280px)');


    const styles = {
        bodyRow: {
            height: '100%',
            width: '100%',
            gridTemplateColumns: isSmallScreen ? '99%' : '30rem calc(100% - 31rem)',
            display: 'grid',
            overflowY: 'auto',
        },
        deckMeta: {
            width: '30rem',
            height: 'auto',
        },
        titleContainer: {
            width: '40rem',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            height: '7%',
            minHeight: '3rem',
        },
        titleText: {
            mb: '0px',
            fontSize: '1.8rem',
        },
        deckContainer: {
            width: '100%',
            minWidth: '37rem',
        },
        deckGridStyle: {
            width: '100%',
            justifyContent: 'center',
            backgroundColor: 'transparent',
            overflow: 'auto',
        },
        titleTextContainer: {
            ml: '10px',
            mb: '10px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
        },
    }

    return (
        <>
            <Grid container sx={styles.bodyRow}>
                <Box sx={styles.deckMeta}>
                    {/* Title Row */}
                    <Box sx={styles.titleContainer}>
                        <PreferenceButton variant={'standard'} buttonFnc={handleBackButton} />
                    </Box>
                    <Box sx={styles.titleTextContainer}>
                        <Typography variant="h3" sx={styles.titleText}>
                            {deck?.deck.name}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: '10px' }}>
                        {deck?.deck.ink_colors.map((color, index) => (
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
                                }}
                            />
                        ))}
                    </Box>

                    {/* Edit/Save/Discard Buttons */}
                    <Box sx={{ display: 'flex', gap: 1, ml: '10px', mt: 2 }}>
                        {!isEditMode ? (
                            <Button
                                variant="contained"
                                onClick={handleEditClick}
                                sx={{
                                    backgroundColor: '#4FABD2',
                                    '&:hover': { backgroundColor: '#3a8fb0' },
                                }}
                            >
                                Edit Deck
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="contained"
                                    onClick={handleSaveClick}
                                    sx={{
                                        backgroundColor: '#4CAF50',
                                        '&:hover': { backgroundColor: '#45a049' },
                                    }}
                                >
                                    Save
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={handleDiscardClick}
                                    sx={{
                                        borderColor: '#f44336',
                                        color: '#f44336',
                                        '&:hover': {
                                            borderColor: '#d32f2f',
                                            backgroundColor: 'rgba(244, 67, 54, 0.1)',
                                        },
                                    }}
                                >
                                    Discard
                                </Button>
                            </>
                        )}
                    </Box>
                </Box>

                {/* Right side: Sort dropdown & deck cards */}
                <Box sx={styles.deckContainer}>
                    <Grid sx={styles.deckGridStyle}>
                        <DeckComponent
                            mainDeck={isEditMode ? { ...deck!, deck: { ...deck!.deck, deckJSON: editedDeckCards } } : deck || undefined}
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
                            isEditMode={isEditMode}
                            onRemoveCard={handleRemoveCard}
                            onIncrementCard={handleIncrementCard}
                            onDecrementCard={handleDecrementCard}
                        />
                    </Grid>
                </Box>
                <ErrorModal
                    open={errorModalOpen}
                    onClose={onCloseError}
                    title={'Deck Error'}
                    errors={deckErrorDetails}
                />
            </Grid>
        </>
    );
};

export default DeckDetails;