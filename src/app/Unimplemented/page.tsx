'use client';
import React from 'react';
import {
    Box,
    Card,
    Typography,
    PopoverOrigin,
    MenuItem,
    Divider,
} from '@mui/material';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import StyledTextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import { IPreviewCard, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { useRouter } from 'next/navigation';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';
import { useUnimplementedCardsQuery } from '@/app/_hooks/queries';

const UnimplementedPage = () => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [previewCardType, setPreviewCardType] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);
    const router = useRouter();

    const {
        unimplementedCards,
        filteredCards,
        availableSets,
        setFilter,
        setSetFilter,
        searchQuery,
        setSearchQuery,
        selectedInkColors,
        setSelectedInkColors,
        isLoading,
        isError,
    } = useUnimplementedCardsQuery();

    // Handle back button click
    const handleBackClick = () => {
        router.push('/');
    };

    // Hover handlers for card preview
    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>, cardType: string) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');

        if (!imageUrl) return;

        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
            setPreviewCardType(cardType);
        }, 200);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    // Handle ink color filter toggle
    const handleInkColorToggle = (color: IInkColor) => {
        setSelectedInkColors(prev => {
            if (prev.includes(color)) {
                return prev.filter(c => c !== color);
            } else {
                return [...prev, color];
            }
        });
    };

    // All available ink colors
    const allInkColors: IInkColor[] = ['amber', 'emerald', 'amethyst', 'ruby', 'sapphire', 'steel'];

    // Popover placement
    const popoverConfig = (): { anchorOrigin: PopoverOrigin; transformOrigin: PopoverOrigin } => ({
        anchorOrigin: {
            vertical: 'center',
            horizontal: -5,
        },
        transformOrigin: {
            vertical: 'center',
            horizontal: 'right',
        },
    });
    // ------------------------STYLES------------------------//
    const styles = {
        pageContainer: {
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column' as const,
            overflowY: 'hidden',
        },
        filterRow: {
            width: '100%',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap' as const,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
        },
        headerRow: {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
            position: 'relative' as const,
        },
        backButton: {
            position: 'absolute' as const,
            left: '10px',
            height: '100%'
        },
        cardOuter: {
            width: '100%',
            height: '100%',
            overflowY: 'auto',
            flex: 1,
        },
        cardStyle: {
            borderRadius: '1.1em',
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column' as const,
            backgroundColor: 'transparent',
        },
        mainContainerStyle: {
            display: 'flex',
            flexWrap: 'wrap' as const,
            gap: '1em',
            padding: '1em',
        },
        cardContainer: {
            backgroundColor: 'black',
            borderRadius: '0.5rem',
            width: '8rem',
            display: 'flex',
            flexDirection: 'column' as const,
            alignItems: 'center',
        },
        styleCard: {
            borderRadius: '0.5rem',
            position: 'relative' as const,
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '0.718',
            width: '100%',
            border: '2px solid transparent',
            boxSizing: 'border-box',
            cursor: 'pointer',
        },
        leaderStyleCard: {
            borderRadius: '0.5rem',
            backgroundSize: 'cover',
            width: '10rem',
            aspectRatio: '1.39',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            border: '2px solid transparent',
            boxSizing: 'border-box',
            cursor: 'pointer'
        },
        filterBox: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            ml: '4rem',
        },
        inkColorFilterBox: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            ml: '4rem',
            gap: '0.5rem',
        },
        inkColorButton: {
            width: '45px',
            height: '45px',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            border: '2px solid transparent',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
                transform: 'scale(1.1)',
            },
        },
        inkColorButtonSelected: {
            // border: '2px solid white',
            filter: 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.8)) drop-shadow(0 0 8px rgba(255, 255, 255, 0.6))',
        },
        resultsCount: {
            color: 'white',
            textAlign: 'center',
            margin: '0.5rem 0',
        }
    };

    return (
        <Box sx={styles.pageContainer}>
            {/* Header with Back button */}
            <Box sx={styles.headerRow}>
                <Box sx={styles.backButton}>
                    <PreferenceButton
                        variant={'standard'}
                        text="Back"
                        buttonFnc={handleBackClick}
                    />
                </Box>
                <Typography variant={'h5'} color="white">
                    Unimplemented Cards
                </Typography>
            </Box>

            {/* Filters */}
            <Box sx={styles.filterRow}>
                <Box sx={styles.filterBox}>
                    <Typography variant={'h3'}>Set filter</Typography>
                    <StyledTextField
                        select
                        value={setFilter}
                        onChange={(e) => setSetFilter(e.target.value)}
                        sx={{ width: 180, ml: '10px' }}
                    >
                        <MenuItem value="All">All</MenuItem>
                        {availableSets.sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })).map((set) => (
                            <MenuItem key={set.label} value={set.label}>{set.name}</MenuItem>
                        ))}
                    </StyledTextField>
                </Box>
                <Box sx={styles.filterBox}>
                    <Typography variant={'h3'}>Find card</Typography>
                    <StyledTextField
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name..."
                        sx={{ width: '300px', ml: '10px' }}
                    />
                </Box>
                <Box sx={styles.inkColorFilterBox}>
                    <Typography variant={'h3'}>Ink colors</Typography>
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

            <Divider sx={{ width: '100%' }} />

            {/* Results / loading state */}
            <Typography variant="body1" sx={styles.resultsCount}>
                {isLoading && 'Loading cards...'}
                {isError && 'Error loading cards.'}
                {!isLoading && !isError &&
                    `Showing ${filteredCards.length} of ${unimplementedCards.length} cards`}
            </Typography>

            {/* Main card area */}
            <Box sx={styles.cardOuter}>
                <Card sx={styles.cardStyle}>
                    <Box sx={styles.mainContainerStyle}>
                        {filteredCards.map((card: IPreviewCard) => (
                            <Box sx={styles.cardContainer} key={card.id}>
                                <Box
                                    sx={card.types === 'base' ? {
                                        ...styles.leaderStyleCard,
                                        backgroundImage: `url(${s3CardImageURL(card)})`,
                                    } : {
                                        ...styles.styleCard,
                                        backgroundImage: `url(${s3CardImageURL(card)})`,
                                    }}
                                    onMouseEnter={(e) => handlePreviewOpen(e, card.types)}
                                    onMouseLeave={handlePreviewClose}
                                    data-card-url={s3CardImageURL(card)}
                                />
                            </Box>
                        ))}
                    </Box>
                </Card>
            </Box>

            {/* Card preview popover */}
            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={previewCardType || ''}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />
        </Box>
    );
}

export default UnimplementedPage;