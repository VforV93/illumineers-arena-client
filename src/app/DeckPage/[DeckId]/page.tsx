'use client';
import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery, Button, TextField, Alert, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import Grid from '@mui/material/Grid';
import Autocomplete from '@mui/material/Autocomplete';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { useCardVariantMapQuery, useVariantPreferences, useDeckQuery, useCardMapQuery } from '@/app/_hooks/queries';
import { useImplementedCardsQuery } from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { IDeckCard } from '@/app/_hooks/data/cards';
import { IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const params = useParams();
    const deckId = params?.DeckId as string;
    const { user } = useUser();
    // Variant map query
    const { data: variantMap = [], isLoading: variantMapLoading } = useCardVariantMapQuery(user?.role);

    // User's variant preferences (query + mutation)
    const { data: userVariantPreferences, saveVariantPreference: saveVariantPreferenceMutation } = useVariantPreferences(user?.role);

    // Card map for adding cards by ID
    const { data: cardMap = [] } = useCardMapQuery();

    // Implemented cards (used to flag unimplemented cards in the deck) + filters for the add-card select
    const {
        implementedCards = [],
        filteredCards,
        availableSets,
        setFilter,
        setSetFilter,
        selectedInkColors,
        setSelectedInkColors,
    } = useImplementedCardsQuery();

    // error handling
    const [errorModalOpen, setErrorModalOpen] = useState(false);

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // Edit mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedDeckCards, setEditedDeckCards] = useState<IDeckCard[]>([]);
    const [originalDeckCards, setOriginalDeckCards] = useState<IDeckCard[]>([]);
    const [selectedImplementedCardId, setSelectedImplementedCardId] = useState<string>('');
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedDeckName, setEditedDeckName] = useState('');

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
        if (deck?.deck.name != null) {
            setEditedDeckName(deck.deck.name);
        }
    }, [deck]);

    // Clear selected card if it's no longer in the filtered list
    useEffect(() => {
        if (selectedImplementedCardId && filteredCards) {
            const stillPresent = filteredCards.some((c) => c.id === selectedImplementedCardId);
            if (!stillPresent) setSelectedImplementedCardId('');
        }
    }, [selectedImplementedCardId, filteredCards]);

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
        // TODO: Implement API call to save the edited deck (and editedDeckName)
        console.log('Saving deck changes:', editedDeckCards, 'name:', editedDeckName);
        // For now, just exit edit mode
        setOriginalDeckCards([...editedDeckCards]);
        setIsEditingTitle(false);
        setIsEditMode(false);
    };

    const handleDiscardClick = () => {
        setEditedDeckCards([...originalDeckCards]);
        setEditedDeckName(deck?.deck.name ?? '');
        setIsEditingTitle(false);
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

    const handleInkColorToggle = (color: IInkColor) => {
        setSelectedInkColors(prev =>
            prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
        );
    };

    const handleAddSelectedImplementedCard = () => {
        if (!selectedImplementedCardId || !cardMap) return;

        const mapEntry = cardMap.find((entry) => entry.id === selectedImplementedCardId);
        if (!mapEntry) return;

        setEditedDeckCards((prev) => {
            const existing = prev.find((card) => card.id === selectedImplementedCardId);
            if (existing) {
                if (existing.count >= 4) {
                    return prev;
                }
                return prev.map((card) =>
                    card.id === selectedImplementedCardId
                        ? { ...card, count: card.count + 1 }
                        : card
                );
            }

            const newCard: IDeckCard = {
                id: mapEntry.id,
                count: 1,
                internal_name: mapEntry.internal_name,
                ink_colors: mapEntry.ink_colors,
                type: mapEntry.type,
            };

            return [...prev, newCard];
        });
    };

    const isSmallScreen = useMediaQuery('(max-width: 1280px)');
    const allInkColors: IInkColor[] = ['amber', 'emerald', 'amethyst', 'ruby', 'sapphire', 'steel'];

    const setOptions = React.useMemo(
        () => ['All', ...availableSets.map((s) => s.label)],
        [availableSets]
    );

    const getSetOptionLabel = (option: string) => {
        if (option === 'All') return 'All sets';
        const found = availableSets.find((s) => s.label === option);
        return found?.name ?? option;
    };

    const selectedCardOption = React.useMemo(
        () => (filteredCards ?? []).find((c) => c.id === selectedImplementedCardId) ?? null,
        [filteredCards, selectedImplementedCardId]
    );

    // Derive deck ink_colors from current cards (so adding/removing cards updates the displayed colors)
    const displayInkColors = React.useMemo(() => {
        const cards = isEditMode ? editedDeckCards : deck?.deck.deckJSON ?? [];
        const set = new Set<string>();
        cards.forEach((card) => card.ink_colors?.forEach((c) => set.add(c)));
        return Array.from(set);
    }, [isEditMode, editedDeckCards, deck?.deck.deckJSON]);

    const displayCardCount = React.useMemo(() => {
        const cards = isEditMode ? editedDeckCards : deck?.deck.deckJSON ?? [];
        return cards.reduce((sum, card) => sum + (card.count ?? 0), 0);
    }, [isEditMode, editedDeckCards, deck?.deck.deckJSON]);

    // Derive unimplemented cards for this deck from implemented cards list
    const implementedCardIds = React.useMemo(
        () => new Set(implementedCards.map((card) => card.id)),
        [implementedCards]
    );

    const unimplementedCardsInDeck = React.useMemo(
        () =>
            deck?.deck.deckJSON
                ?.filter((card) => !implementedCardIds.has(card.id))
                .map((card) => ({ id: card.id })) ?? [],
        [deck, implementedCardIds]
    );

    // Extend deck data passed to DeckComponent with derived unimplemented cards
    const deckWithUnimplemented = deck
        ? {
            ...deck,
            unimplementedCards: unimplementedCardsInDeck as any,
        }
        : undefined;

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
        implementedSelectContainer: {
            ml: '10px',
            mt: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
        },
        filterSelect: {
            backgroundColor: '#0b1622',
            color: 'white',
            borderRadius: '4px',
            border: '1px solid #4FABD2',
            padding: '6px 8px',
            minWidth: '100%',
            '&:focus': {
                outline: 'none',
                borderColor: '#3a8fb0',
            },
        },
        autocompleteInput: {
            '& .MuiOutlinedInput-root': {
                backgroundColor: '#0b1622',
                color: 'white',
                borderRadius: '4px',
                justifyContent: 'flex-start',
                '& fieldset': {
                    borderColor: '#4FABD2',
                },
                '&:hover fieldset': {
                    borderColor: '#3a8fb0',
                },
                '&.Mui-focused fieldset': {
                    borderColor: '#3a8fb0',
                },
            },
            '& .MuiInputLabel-root': {
                color: 'rgba(255,255,255,0.7)',
            },
            '& .MuiOutlinedInput-input': {
                padding: '6px 8px',
                textAlign: 'left',
            },
            '& .MuiSvgIcon-root': {
                color: 'white',
            },
        },
        inkColorButton: {
            width: '36px',
            height: '36px',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            border: '2px solid transparent',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': { transform: 'scale(1.1)' },
        },
        inkColorButtonSelected: {
            filter: 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.9))',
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
                        {isEditMode && isEditingTitle ? (
                            <TextField
                                value={editedDeckName}
                                onChange={(e) => setEditedDeckName(e.target.value)}
                                onBlur={() => setIsEditingTitle(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') setIsEditingTitle(false);
                                }}
                                size="small"
                                autoFocus
                                sx={{
                                    ...styles.titleText,
                                    minWidth: '12rem',
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#0b1622',
                                        color: 'white',
                                        fontSize: '1.8rem',
                                        '& fieldset': { borderColor: '#4FABD2' },
                                        '&:hover fieldset': { borderColor: '#3a8fb0' },
                                    },
                                }}
                            />
                        ) : (
                            <>
                                <Typography variant="h3" sx={styles.titleText}>
                                    {isEditMode ? editedDeckName || deck?.deck.name : deck?.deck.name}
                                </Typography>
                                {isEditMode && (
                                    <IconButton
                                        size="small"
                                        onClick={() => setIsEditingTitle(true)}
                                        sx={{ color: '#4FABD2', ml: 0.5 }}
                                        aria-label="Edit deck title"
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                )}
                            </>
                        )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: '10px', flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            {displayInkColors.map((color, index) => (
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
                        {displayInkColors.length > 2 && (
                            <Alert severity="warning" sx={{ py: 0, '& .MuiAlert-message': { fontSize: '0.875rem' } }}>
                                Deck has more than 2 ink colors
                            </Alert>
                        )}
                    </Box>

                    {/* Edit Deck Button */}
                    {!isEditMode && (
                        <Box sx={{ display: 'flex', gap: 1, ml: '10px', mt: 2 }}>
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
                        </Box>
                    )}

                    {/* Implemented cards: Set + Ink filters, then card select (edit mode only) */}
                    {isEditMode && (
                        <Box sx={styles.implementedSelectContainer}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                Add card (only implemented cards available)
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                                <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 0.5 }}>
                                    <Typography variant="caption">Set</Typography>
                                    <Autocomplete
                                        size="small"
                                        options={setOptions}
                                        value={setFilter ?? 'All'}
                                        onChange={(_, newValue) => {
                                            const value = newValue || 'All';
                                            setSetFilter(value);
                                        }}
                                        getOptionLabel={(option) => getSetOptionLabel(option)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                placeholder="Filter by set"
                                                sx={styles.autocompleteInput}
                                            />
                                        )}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 0.5 }}>
                                    <Typography variant="caption">Ink colors</Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {allInkColors.map((color) => (
                                            <Box
                                                key={color}
                                                onClick={() => handleInkColorToggle(color)}
                                                sx={{
                                                    ...styles.inkColorButton,
                                                    backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                                    ...(selectedInkColors.includes(color) ? styles.inkColorButtonSelected : {}),
                                                }}
                                                title={color.charAt(0).toUpperCase() + color.slice(1)}
                                            />
                                        ))}
                                    </Box>
                                </Box>
                            </Box>
                            <Typography variant="caption" sx={{ mt: 0.5 }}>
                                Card
                            </Typography>
                            <Autocomplete
                                size="small"
                                options={filteredCards ?? []}
                                value={selectedCardOption}
                                onChange={(_, newValue) => {
                                    setSelectedImplementedCardId(newValue?.id ?? '');
                                }}
                                getOptionLabel={(option) =>
                                    option
                                        ? `${option.nameAndSubtitle} (${option.setId?.set}-${option.setId?.number})`
                                        : ''
                                }
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                renderOption={(props, option) => (
                                    <li {...props} key={option.id}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                                                {option.inkColors?.map((color) => (
                                                    <Box
                                                        key={color}
                                                        sx={{
                                                            width: '20px',
                                                            height: '20px',
                                                            backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                                            backgroundSize: 'contain',
                                                            backgroundRepeat: 'no-repeat',
                                                            backgroundPosition: 'center',
                                                        }}
                                                    />
                                                ))}
                                            </Box>
                                            <Typography variant="body2" component="span">
                                                {option.nameAndSubtitle} ({option.setId?.set}-{option.setId?.number})
                                            </Typography>
                                        </Box>
                                    </li>
                                )}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search card by name"
                                        sx={styles.autocompleteInput}
                                        slotProps={{
                                            input: {
                                                ...params.InputProps,
                                                startAdornment: (
                                                    <>
                                                        {selectedCardOption?.inkColors?.length ? (
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'flex-start',
                                                                    textAlign: 'left',
                                                                    gap: 0.25,
                                                                    mr: 0.5,
                                                                }}
                                                            >
                                                                {selectedCardOption.inkColors.map((color) => (
                                                                    <Box
                                                                        key={color}
                                                                        sx={{
                                                                            width: '20px',
                                                                            height: '20px',
                                                                            backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                                                            backgroundSize: 'contain',
                                                                            backgroundRepeat: 'no-repeat',
                                                                            backgroundPosition: 'center',
                                                                        }}
                                                                    />
                                                                ))}
                                                            </Box>
                                                        ) : null}
                                                        {params.InputProps.startAdornment}
                                                    </>
                                                ),
                                            },
                                        }}
                                    />
                                )}
                                sx={{ mt: 0.5 }}
                            />
                            <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                                <Button
                                    variant="contained"
                                    onClick={handleAddSelectedImplementedCard}
                                    disabled={!selectedImplementedCardId}
                                >
                                    Add to deck
                                </Button>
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
                            </Box>
                        </Box>
                    )}
                </Box>

                {/* Right side: Sort dropdown & deck cards */}
                <Box sx={styles.deckContainer}>
                    <Grid sx={styles.deckGridStyle}>
                        <DeckComponent
                            mainDeck={
                                isEditMode && deckWithUnimplemented
                                    ? {
                                          ...deckWithUnimplemented,
                                          deck: {
                                              ...deckWithUnimplemented.deck,
                                              deckJSON: editedDeckCards,
                                              ink_colors: displayInkColors,
                                          },
                                      }
                                    : deckWithUnimplemented
                            }
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
                            isEditMode={isEditMode}
                            onRemoveCard={handleRemoveCard}
                            onIncrementCard={handleIncrementCard}
                            onDecrementCard={handleDecrementCard}
                            cardCountAlert={
                                displayCardCount < 60 ? (
                                    <Alert severity="warning" sx={{ py: 0, '& .MuiAlert-message': { fontSize: '0.875rem' } }}>
                                        Fewer than 60 cards ({displayCardCount})
                                    </Alert>
                                ) : undefined
                            }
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