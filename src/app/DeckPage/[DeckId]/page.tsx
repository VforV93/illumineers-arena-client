'use client';
import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import Grid from '@mui/material/Grid';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { ArrowLeft } from 'lucide-react';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { useCardVariantMapQuery, useVariantPreferences, useDeckQuery } from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { Role } from '@/app/_utils/roleUtils';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';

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

    const isSmallScreen = useMediaQuery('(max-width: 1280px)');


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
        infoContainer: {
            ml: '1rem',
            p: '0.75rem 1rem',
            borderRadius: '8px',
            backgroundColor: 'rgba(46, 52, 64, 0.9)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
        },
        infoText: {
            color: '#E5E9F0',
            fontSize: '0.9rem',
        },
    }

    const hasUnimplementedCards = (deck?.unimplementedCards?.length ?? 0) > 0;

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Box sx={styles.headerRow}>
                <AppButton size="icon" onClick={handleBackButton}><ArrowLeft className="h-4 w-4" /></AppButton>
                {user && (user.role === Role.Common || user?.role === Role.Legendary) && (
                        <Box sx={styles.infoContainer}>
                            <Typography variant="body2" sx={styles.infoText}>
                                Card variant customization is available for{' '}
                                <strong>Enchanted</strong> roles. Upgrade to unlock all card variants (including ✨holographic ones) and support the project.
                            </Typography>
                            <UpgradeButton />
                        </Box>
                    )}
            </Box>
            <Box sx={styles.bodyRow}>
                <Box sx={styles.deckMeta}>
                    {/* Title Row */}
                    <Box sx={styles.titleTextContainer}>
                            <>
                                <Typography variant="h3" sx={styles.titleText}>
                                    {deck?.deck.name}
                                </Typography>
                            </>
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
                    {hasUnimplementedCards && (
                        <Box
                            sx={{
                                mt: 2,
                                ml: '10px',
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
                                Some cards in this deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games. <br />Join our Discord if you want to request specific cards to be implemented.
                            </Typography>
                        </Box>
                    )}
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
            </Box>
        </Box>
    );
};

export default DeckDetails;