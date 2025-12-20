'use client';
import React, { useEffect, useState } from 'react';
import {
    Box,
    Card,
    Typography,
    PopoverOrigin,
    MenuItem, Divider
} from '@mui/material';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import StyledTextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import { IPreviewCard, IPreviewServerCard, IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import { useRouter } from 'next/navigation';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/Cards/CardPreviewPopover';

const UnimplementedPage = () => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [previewCardType, setPreviewCardType] = React.useState<string | null>(null);
    const [unimplementedCards, setUnimplementedCards] = React.useState<IPreviewCard[]>([]);
    const [filteredCards, setFilteredCards] = React.useState<IPreviewCard[]>([]);
    const [availableSets, setAvailableSets] = React.useState<string[]>([]);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);
    const router = useRouter();

    // Filter states
    const [setFilter, setSetFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedInkColors, setSelectedInkColors] = useState<IInkColor[]>([]);

    useEffect(() => {
        // Fetch unimplemented cards
        const fetchUnimplementedCards = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/get-unimplemented`);
                if (!response.ok) {
                    throw new Error(`Error fetching cards: ${response.statusText}`);
                }
                const data = await response.json() as IPreviewServerCard[];

                const previewCards = data.map((card: IPreviewServerCard) => {
                    return ({
                        id: card.id,
                        setId: {
                            set: card.set_id.set,
                            number: card.set_id.number
                        },
                        types: card.types,
                        nameAndSubtitle: card.name_and_subtitle,
                        inkColors: (card.ink_colors || []) as IInkColor[]
                    }) as IPreviewCard;
                });

                const sortedData = previewCards.sort((a: IPreviewCard, b: IPreviewCard) => {
                    if (a.setId && b.setId) {
                        return a.setId.number.localeCompare(b.setId.number, undefined, { numeric: true });
                    }
                    return 0;
                });
                setUnimplementedCards(sortedData);
                setFilteredCards(sortedData);

                // Extract unique sets for the filter dropdown
                const sets = previewCards.reduce((acc: string[], card: IPreviewCard) => {
                    if (card.setId && card.setId.set && !acc.includes(card.setId.set)) {
                        acc.push(card.setId.set.toUpperCase());
                    }
                    return acc;
                }, []);

                setAvailableSets(sets);
            } catch (error) {
                console.error('Error fetching cards:', error);
            }
        };

        fetchUnimplementedCards();
    }, []);

    // Apply filters whenever filter criteria change
    useEffect(() => {
        let results = unimplementedCards;

        // Apply set filter if not "All"
        if (setFilter !== 'All') {
            results = results.filter((card: IPreviewCard) =>
                card.setId && card.setId.set.toUpperCase() === setFilter
            );
        }

        // Apply search query filter if not empty
        if (searchQuery.trim() !== '') {
            const query = searchQuery.toLowerCase();
            results = results.filter((card: IPreviewCard) => {
                const nameAndSubtitle = card.nameAndSubtitle?.toLowerCase() || '';
                return nameAndSubtitle.includes(query);
            });
        }

        // Apply ink color filter if any colors are selected
        if (selectedInkColors.length > 0) {
            results = results.filter((card: IPreviewCard) => {
                if (!card.inkColors || card.inkColors.length === 0) return false;
                
                if (selectedInkColors.length === 2) {
                    // If 2 colors selected:
                    // - Card with 1 color: include if that color is one of the 2 selected
                    // - Card with 2 colors: include only if it has exactly those 2 colors
                    if (card.inkColors.length === 1) {
                        return selectedInkColors.includes(card.inkColors[0]);
                    } else if (card.inkColors.length === 2) {
                        const cardColorsSet = new Set(card.inkColors);
                        const selectedColorsSet = new Set(selectedInkColors);
                        return cardColorsSet.size === selectedColorsSet.size && 
                               card.inkColors.every(color => selectedColorsSet.has(color));
                    } else {
                        return false; // Cards with 3+ colors are excluded when 2 colors are selected
                    }
                } else {
                    // If 1 color or 3+ colors selected: card must include at least one of the selected colors
                    return card.inkColors.some(color => selectedInkColors.includes(color));
                }
            });
        }

        setFilteredCards(results);
    }, [unimplementedCards, setFilter, searchQuery, selectedInkColors]);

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
                        sx={{ width: 150, ml: '10px' }}
                    >
                        <MenuItem value="All">All</MenuItem>
                        {availableSets.map((set) => (
                            <MenuItem key={set} value={set}>{set}</MenuItem>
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

            {/* Results count */}
            <Typography variant="body1" sx={styles.resultsCount}>
                Showing {filteredCards.length} of {unimplementedCards.length} cards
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