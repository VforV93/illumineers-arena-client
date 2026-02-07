'use client';
import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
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
        infoContainer: {
            mb: '1rem',
            mx: '10px',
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
            maxWidth: '32rem',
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
                </Box>

                {/* Right side: Sort dropdown & deck cards */}
                <Box sx={styles.deckContainer}>
                    {user && user.role === Role.Common && (
                        <Box sx={styles.infoContainer}>
                            <Typography variant="body2" sx={styles.infoText}>
                                Card variant customization is available for{' '}
                                <strong>Legendary</strong> and higher roles. Upgrade to unlock all card variants (including ✨holographic ones) and support the project.
                            </Typography>
                            <UpgradeButton />
                        </Box>
                    )}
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