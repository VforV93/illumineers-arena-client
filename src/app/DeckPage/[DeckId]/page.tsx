'use client';
import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery, Button, IconButton } from '@mui/material';
import { Warning } from '@mui/icons-material';
import { BlackTooltip } from '@/app/_components/_sharedcomponents/Cards/BlackTooltip';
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
import { useCardVariantMapQuery, useVariantPreferences, useDeckQuery, useCardMapQuery, useDecksQuery } from '@/app/_hooks/queries';
import { useImplementedCardsQuery } from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { IDeckCard } from '@/app/_hooks/data/cards';
import { IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import StyledTextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import InkColorSelector from '@/app/_components/_sharedcomponents/Filters/InkColorSelector';
import SetFilterSelect from '@/app/_components/_sharedcomponents/Filters/SetFilterSelect';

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

    // Decks list + edit mutation (for saving edited deck)
    const { editDeck, editDeckMutation } = useDecksQuery();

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

    const handleSaveClick = async () => {
        if (!deckId || !deck) return;
        try {
            const newDeckId = await editDeck(deckId, {
                name: editedDeckName.trim() || deck.deck.name,
                deckJSON: editedDeckCards,
                ink_colors: displayInkColors.length > 0 ? displayInkColors : undefined,
            });
            setOriginalDeckCards([...editedDeckCards]);
            setEditedDeckName(editedDeckName.trim() || deck.deck.name);
            setIsEditingTitle(false);
            setIsEditMode(false);
            router.push(`/DeckPage/${newDeckId}`);
        } catch (err) {
            console.error('Failed to save deck:', err);
            setDeckErrorDetails((err as Error).message ?? 'Failed to save deck');
            setErrorModalOpen(true);
        }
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
        headerRow: {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        bodyRow: {
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: isSmallScreen ? 'column' as const : 'row' as const,
            alignItems: 'stretch',
            overflow: 'auto',
            gap: '1rem',
        },
        deckMeta: {
            width: isSmallScreen ? '100%' : '30rem',
            height: 'auto',
            position: isSmallScreen ? 'static' as const : 'sticky' as const,
            top: isSmallScreen ? 'auto' : '0',
            alignSelf: isSmallScreen ? 'stretch' : 'flex-start',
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
            minWidth: isSmallScreen ? '0' : '37rem',
            flex: 1,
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
            mt: 3,
            mb: 2,
            px: 2,
            py: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            borderRadius: 2,
            border: '1px solid rgba(79, 171, 210, 0.6)',
            background: 'linear-gradient(135deg, rgba(9, 30, 66, 0.9), rgba(14, 45, 78, 0.9))',
            boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.7), 0 8px 20px rgba(0, 0, 0, 0.5)',
        },
        filterRow: {
            width: '100%',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap' as const,
            alignItems: 'center',
            justifyContent: 'flex-start',
            marginBottom: '1rem',
        },
        filterBox: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            flex: 1,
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
    }

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Box sx={styles.headerRow}>
                <PreferenceButton variant={'standard'} buttonFnc={handleBackButton} />
                {isEditMode && (
                    <Box
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.75,
                            mr: 1.5,
                        }}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 700,
                                letterSpacing: 0.5,
                                textTransform: 'uppercase',
                                fontSize: '0.75rem',
                                color: '#4FABD2',
                            }}
                        >
                            Edit mode
                        </Typography>
                        <Box
                            sx={{
                                px: 1,
                                py: 0.25,
                                borderRadius: 999,
                                backgroundColor: 'rgba(79, 171, 210, 0.18)',
                                border: '1px solid rgba(79, 171, 210, 0.7)',
                                color: '#E0F4FF',
                                fontSize: '0.7rem',
                                fontWeight: 500,
                            }}
                        >
                            Changes are not yet saved
                        </Box>
                    </Box>
                )}
            </Box>
            <Box sx={styles.bodyRow}>
                <Box sx={styles.deckMeta}>
                    {/* Title Row */}
                    <Box sx={styles.titleTextContainer}>
                        {isEditMode && isEditingTitle ? (
                            <StyledTextField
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
                                        fontSize: '1.8rem',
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
                            <BlackTooltip title="Deck has more than 2 ink colors" placement="right">
                                <Warning
                                    sx={{
                                        fontSize: 22,
                                        color: '#ffe500',
                                        ml: 0.5,
                                        cursor: 'help',
                                        flexShrink: 0,
                                    }}
                                />
                            </BlackTooltip>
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
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    fontWeight: 700,
                                    letterSpacing: 0.5,
                                    textTransform: 'uppercase',
                                    fontSize: '0.8rem',
                                    color: '#4FABD2',
                                }}
                            >
                                Add a card (implemented cards only)
                            </Typography>
                            <Box sx={styles.filterRow}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Typography variant="h3">Set filter</Typography>
                                    <SetFilterSelect
                                        availableSets={availableSets}
                                        value={setFilter}
                                        onChange={setSetFilter}
                                        size="small"
                                        placeholder="Filter by set"
                                        sx={{ width: 180 }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Typography variant="h3">Ink colors</Typography>
                                    <InkColorSelector
                                        selectedInkColors={selectedInkColors}
                                        onToggle={(color: IInkColor) =>
                                            setSelectedInkColors(prev =>
                                                prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
                                            )
                                        }
                                        buttonSize={35}
                                        containerSx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}
                                    />
                                </Box>
                                <Box sx={styles.filterBox}>
                                    <Typography variant="h3">Find card</Typography>
                                    <Box sx={{ minWidth: '300px', flex: 1, ml: '10px' }}>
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
                                                <StyledTextField
                                                    {...params}
                                                    placeholder="Search card by name"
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
                                        />
                                    </Box>
                                </Box>
                            </Box>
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
                                    disabled={editDeckMutation.isPending}
                                    sx={{
                                        backgroundColor: '#4CAF50',
                                        '&:hover': { backgroundColor: '#45a049' },
                                    }}
                                >
                                    {editDeckMutation.isPending ? 'Saving…' : 'Save'}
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
                                    <BlackTooltip title={`Fewer than 60 cards (${displayCardCount})`} placement="left">
                                        <Warning
                                            sx={{
                                                fontSize: 22,
                                                color: '#ffe500',
                                                cursor: 'help',
                                                flexShrink: 0,
                                            }}
                                        />
                                    </BlackTooltip>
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
            </Box>
        </Box>
    );
};

export default DeckDetails;