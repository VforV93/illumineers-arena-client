'use client';
import React, { useEffect, useState } from 'react';
import { Box, Popover, Typography, useMediaQuery } from '@mui/material';
import Grid from '@mui/material/Grid';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { useDeckQuery } from '@/app/_hooks/queries/deck/useDeckQuery';
import { useUser } from '@/app/_contexts/User.context';
import { fetchCardVariantMap, ICardVariantMap } from '@/app/_hooks/data/variants';
import { saveCardVariantPreference, getUserVariantPreferences, IVariantPreferencesResponse } from '@/app/_hooks/data/variants';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const { user } = useUser();
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const params = useParams();
    const deckId = params?.DeckId as string;
    const [leaderSecondSide, setLeaderSecondSide] = useState<boolean>(false)

    // Variant map state
    const [variantMap, setVariantMap] = useState<ICardVariantMap>([]);
    const [variantMapLoading, setVariantMapLoading] = useState(true);
    
    // User's variant preferences
    const [userVariantPreferences, setUserVariantPreferences] = useState<IVariantPreferencesResponse | null>(null);

    // error handling
    const [errorModalOpen, setErrorModalOpen] = useState(false);

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // preview states
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);
    const [displayDeck, setDisplayDeck] = useState(null);

    // State for delete confirmation dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);

    // Single-deck query for this page
    const {
        deck,
        isLoading: deckLoading,
        error: deckError,
    } = useDeckQuery(deckId);


    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');
        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`)
        }, 500);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setLeaderSecondSide(false);
        setAnchorElement(null);
    };

    // Load variant map once
    const fetchVariantMapFromServer = async () => {
        try {
            const variantMapData = await fetchCardVariantMap();
            setVariantMap(variantMapData);
        } catch (error) {
            console.error('Failed to load variant map:', error);
            // Silently fail - variant features just won't be available
            setVariantMap([]);
        } finally {
            setVariantMapLoading(false);
        }
    }

    // Load user variant preferences once
    const fetchUserVariantPreferencesFromServer = async () => {
        try {
            const preferences = await getUserVariantPreferences();
            setUserVariantPreferences(preferences);
        } catch (error) {
            console.error('Failed to load user variant preferences:', error);
            // Silently fail - user can still select preferences
            setUserVariantPreferences(null);
        }
    }

    // Kick off variant and preferences fetches on mount
    useEffect(() => {
        fetchVariantMapFromServer();
        fetchUserVariantPreferencesFromServer();
    }, []);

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

    const handleBackButton = () => {
        router.push('/DeckPage');
    };


    const onCloseError = () => {
        setErrorModalOpen(false);
        router.push('/DeckPage');
    }

    const handleVariantChange = async (cardId: string, newVariantId: string, rarity: string) => {
        // Optimistically update the UI
        setUserVariantPreferences((prev) => {
            if (!prev) {
                return {
                    userId: user?.id || '',
                    list: [{ cardId, variantCardId: newVariantId, rarity }]
                };
            }

            // Update existing or add new preference
            const existingIndex = prev.list.findIndex((p) => p.cardId === cardId);
            const newList = [...prev.list];
            
            if (existingIndex >= 0) {
                newList[existingIndex] = { cardId, variantCardId: newVariantId, rarity };
            } else {
                newList.push({ cardId, variantCardId: newVariantId, rarity });
            }

            return {
                ...prev,
                list: newList
            };
        });

        // Save to backend
        try {
            const result = await saveCardVariantPreference(cardId, newVariantId, rarity);
        } catch (error) {
            console.error('Failed to save variant preference:', error);
            // Revert optimistic update on error
            getUserVariantPreferences()
                .then((prefs) => {
                    setUserVariantPreferences(prefs);
                })
                .catch(console.error);
        }
    }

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
        editBox: {
            width: '16px',
            height: '16px',
            backgroundImage: 'url(/edit.svg)',
            ml: '10px',
            cursor: 'pointer',
        },
        deckButtons: {
            width: '100%',
            height: '7%',
            minHeight: '3rem',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'end',
        },
        sortBy: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        sortText: {
            mb: '0px',
            minWidth: '65px'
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

        // Example style blocks for stats
        statsContainer: {
            marginTop: '1rem',
            height: '69%',
            overflowY: 'auto',
        },
        overallStatsBox: {
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1rem',
            ml: '5px',
        },
        gamesCircle: {
            width: '25px',
            height: '25px',
            mr: '15px',
            borderRadius: '50%',
        },
        gamesRow: {
            ml: '30px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            mb: '5px',
        },
        editButtons: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'end',
        },
        titleTextContainer: {
            ml: '10px',
            mb: '10px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
        },
        cardPreview: {
            borderRadius: '.38em',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: leaderSecondSide ? '1 / 1.4' : '1.4 / 1',
            width: '21rem',
            position: 'relative',
        },
        viewDeck: {
            width: '429px',
            ml: '40px'
        },
        ctrlText: {
            bottom: '0px',
            display: 'flex',
            justifySelf: 'center',
            width: 'fit-content',
            height: '2rem',
            color: 'white',
            fontSize: '1rem',
            fontWeight: 'bold',
            textShadow: `
                -1px -1px 0 #000,  
                 1px -1px 0 #000,
                -1px  1px 0 #000,
                 1px  1px 0 #000
            `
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
                    <Popover
                        id="mouse-over-popover"
                        sx={{ pointerEvents: 'none' }}
                        open={open}
                        anchorEl={anchorElement}
                        anchorOrigin={{
                            vertical: 'center',
                            horizontal: -5,
                        }}
                        transformOrigin={{
                            vertical: 'center',
                            horizontal: 'right',
                        }}
                        onClose={handlePreviewClose}
                        disableRestoreFocus
                        slotProps={{ paper: { sx: { backgroundColor: 'transparent' } } }}
                    >
                        <Box sx={{ ...styles.cardPreview, backgroundImage: `${previewImage}` }} >
                        </Box>
                    </Popover>
                    <Box sx={styles.titleTextContainer}>
                        <Typography variant="h3" sx={styles.titleText}>
                            {deck?.deck.name}
                        </Typography>
                        {/* <Box sx={styles.editBox} />*/}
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
                </Box>

                {/* Right side: Sort dropdown & deck cards */}
                <Box sx={styles.deckContainer}>
                    <Grid sx={styles.deckGridStyle}>
                        <DeckComponent 
                            mainDeck={deck || undefined} 
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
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