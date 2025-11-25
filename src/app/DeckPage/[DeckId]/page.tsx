'use client';
import React, { useEffect, useState } from 'react';
import { Box, Popover, Typography, useMediaQuery } from '@mui/material';
import Grid from '@mui/material/Grid2';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
// import PercentageCircle from '@/app/_components/DeckPage/DeckComponent/PercentageCircle';
// import AnimatedStatsTable from '@/app/_components/DeckPage/DeckComponent/AnimatedStatsTable';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import ConfirmationDialog from '@/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import {
    deleteDecks,
    getDeckFromServer,
} from '@/app/_utils/DeckStorageUtils';
import {
    IDeckDetailedData,
    IDeckPageStats,
    IDeckStats,
    // IMatchTableStats,
    IMatchupStatEntity,
} from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useUser } from '@/app/_contexts/User.context';
import { IUser } from '@/app/_contexts/UserTypes';
import { fetchCardVariantMap, ICardVariantMap } from '@/app/_utils/fetchCardVariantMap';
import { saveCardVariantPreference, getUserVariantPreferences, IVariantPreferencesResponse } from '@/app/_utils/variantPreferencesApi';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const { user } = useUser();
    const [deckData, setDeckData] = useState<IDeckDetailedData | undefined>(undefined);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    // const [deckStats, setDeckStats] = React.useState<IDeckPageStats>({ wins: 0, winPercentage: 0, draws: 0, losses: 0, totalGames: 0 });
    // const [opponentStats, setOpponentStats] = React.useState<IMatchTableStats[] | null>(null);
    const params = useParams();
    const deckId = params?.DeckId;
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
    const [displayDeck, setDisplayDeck] = useState<IDeckDetailedData | null>(null);

    // State for delete confirmation dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);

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

    // const calculateStats = (deckDataStats: IDeckStats | undefined) => {
    //     const totalGames = deckDataStats ? deckDataStats.wins + deckDataStats.losses + deckDataStats.draws : 0;
    //     const winPercentage = totalGames > 0 && deckDataStats ? Math.round((deckDataStats?.wins / totalGames) * 100) : 0;
    //     const calculatedStats: IDeckPageStats = {
    //         wins: deckDataStats?.wins ?? 0,
    //         losses: deckDataStats?.losses ?? 0,
    //         draws: deckDataStats?.draws ?? 0,
    //         totalGames,
    //         winPercentage
    //     }
    //     setDeckStats(calculatedStats);
    // }

    /**
     * Formats opponent statistics with additional calculated fields
     * @param opponentStats Array of opponent stats from the database
     * @returns Formatted stats with added total and winPercentage fields
     */
    const getFormattedOpponentStats = (opponentStats: IMatchupStatEntity[] | undefined) => {
        if (!opponentStats || !Array.isArray(opponentStats)) {
            return [];
        }

        // const oppStats = opponentStats.map(stat => {
        //     const wins = stat.wins || 0;
        //     const losses = stat.losses || 0;
        //     const draws = stat.draws || 0;
        //     const total = wins + losses + draws;
        //     const winPercentage = total > 0 ? Math.round((wins / total) * 100) : 0;

        //     return {
        //         leaderId: stat.leaderId,
        //         baseId: stat.baseId,
        //         wins,
        //         losses,
        //         draws,
        //         total,
        //         winPercentage
        //     };
        // });
        // setOpponentStats(oppStats);
    };

    useEffect(() => {
        fetchDeckFromServer(deckId);
        fetchVariantMapFromServer();
        fetchUserVariantPreferencesFromServer();
    }, [deckId, user]);

    const fetchDeckFromServer = async (rawDeckId: string | string[]) => {
        if (rawDeckId) {
            // we need to check if the deck is still available
            const deckId = Array.isArray(rawDeckId) ? rawDeckId[0] : rawDeckId;
            try {
                const deckDataServerDetailed: IDeckDetailedData = await getDeckFromServer(deckId, user as IUser);

                setDeckData(deckDataServerDetailed);
                setDisplayDeck(deckDataServerDetailed);
                // calculateStats(deckDataServerDetailed.stats);
                getFormattedOpponentStats(deckDataServerDetailed.stats?.statsByMatchup);
            } catch (error) {
                if (error instanceof Error) {
                    setErrorModalOpen(true);
                    if (error.message.includes('403')) {
                        setDeckErrorDetails({
                            [DeckValidationFailureReason.DeckSetToPrivate]: true,
                        });
                    } else {
                        setDeckErrorDetails('Couldn\'t import. Deck is invalid.');
                    }

                    return;
                } else {
                    setErrorModalOpen(true);
                    setDeckErrorDetails('Server error when attempting to retrieve deck: ' + error);
                }
            }
        }
    }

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

    const handleBackButton = () => {
        router.push('/DeckPage');
    };

    // Open delete confirmation dialog
    const handleDeleteClick = () => {
        setDeleteDialogOpen(true);
    };

    // handle confirm delete
    const handleConfirmDelete = async () => {
        try {
            if (deckId) {
                await deleteDecks([...deckId], user as IUser);
            }
            setDeleteDialogOpen(false);
            router.push('/DeckPage');
        } catch (err) {
            setErrorModalOpen(true);
            setDeckErrorDetails('Error deleting deck/decks: ' + err);
        }
    };

    // Cancel delete operation
    const handleCancelDelete = () => {
        setDeleteDialogOpen(false);
    };

    const onCloseError = () => {
        setErrorModalOpen(false);
        router.push('/DeckPage');
    }

    const handleVariantChange = async (cardId: string, newVariantId: string) => {
        // Optimistically update the UI
        setUserVariantPreferences((prev) => {
            if (!prev) {
                return {
                    id: '',
                    userId: user?.id || '',
                    list: [{ cardId, variantCardId: newVariantId }]
                };
            }

            // Update existing or add new preference
            const existingIndex = prev.list.findIndex((p) => p.cardId === cardId);
            const newList = [...prev.list];
            
            if (existingIndex >= 0) {
                newList[existingIndex] = { cardId, variantCardId: newVariantId };
            } else {
                newList.push({ cardId, variantCardId: newVariantId });
            }

            return {
                ...prev,
                list: newList
            };
        });

        // Save to backend
        try {
            const result = await saveCardVariantPreference(cardId, newVariantId);
            console.log(`Successfully saved variant preference: ${cardId} -> ${newVariantId}`, result);
        } catch (error) {
            console.error('Failed to save variant preference:', error);
            // Revert optimistic update on error
            getUserVariantPreferences()
                .then((prefs) => {
                    console.log('Reverted to server preferences:', prefs);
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
                            {deckData?.deck.name}
                        </Typography>
                        {/* <Box sx={styles.editBox} />*/}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: '10px' }}>
                        {deckData?.deck.ink_colors.map((color, index) => (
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
                    {/* Stats go here */}
                    {/* {(user && displayDeck) ? (
                        <Box sx={styles.statsContainer}>
                            <Box sx={styles.overallStatsBox}>
                                <PercentageCircle percentage={deckStats.winPercentage} size={70} strokeWidth={12} fillColor={'#6CF3D3'} trackColor={'#367684'} textColor="#FFF" />
                                <Box>
                                    <Box sx={styles.gamesRow}>
                                        <Box sx={{ ...styles.gamesCircle, backgroundColor: '#367684' }} />
                                        <Typography variant={'h5'} sx={{ color: '#fff' }}>Games Played: {deckStats.totalGames}</Typography>
                                    </Box>
                                    <Box sx={styles.gamesRow}>
                                        <Box sx={{ ...styles.gamesCircle, backgroundColor: '#6CF3D3' }} />
                                        <Typography variant={'h5'}>Games Won: {deckStats.wins}</Typography>
                                    </Box>
                                </Box>
                            </Box>
                            {opponentStats && (
                                <AnimatedStatsTable
                                    data={opponentStats}
                                    animationDuration={2000}
                                    staggerDelay={100}
                                />
                            )}
                        </Box>
                    ) : (
                        <Box sx={styles.statsContainer}>
                            <Typography variant="h5" sx={{ color: '#fff', textAlign: 'center', padding: 2 }}>
                                Deck statistics are only available to logged-in users.
                            </Typography>
                        </Box>
                    )} */}

                </Box>

                {/* Right side: Sort dropdown & deck cards */}
                <Box sx={styles.deckContainer}>
                    {/* <Box sx={styles.deckButtons}>
                        <Box sx={styles.editButtons}>
                            <PreferenceButton variant={'concede'} text={'Delete'} buttonFnc={handleDeleteClick} />
                        </Box>
                    </Box> */}
                    <Grid sx={styles.deckGridStyle}>
                        <DeckComponent 
                            mainDeck={deckData} 
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
                        />
                    </Grid>
                </Box>
                <ConfirmationDialog
                    open={deleteDialogOpen}
                    title="Delete"
                    message="Do you want to delete this deck?"
                    onCancel={handleCancelDelete}
                    onConfirm={handleConfirmDelete}
                />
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