import React, { useState } from 'react';
import { Box, Typography, PopoverOrigin, Dialog, DialogTitle, DialogContent, IconButton } from '@mui/material';
import { lorcanaNumberFont } from '@/app/fonts';
import CardPreviewPopover from '../CardPreviewPopover';
import { ICardRarityMap, hasAlternativeArts, getAlternativeArtsForCard } from '@/app/_utils/fetchCardRarityMap';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloseIcon from '@mui/icons-material/Close';

interface PreviewCardWithRarityProps {
    type: string;
    count: number;
    url: string;
    cardId: string;
    rarityMap: ICardRarityMap;
    selectedRarityId?: string;
    onRarityChange?: (cardId: string, newRarityId: string) => void;
    notImplemented?: boolean;
}

const PreviewCardWithRarity: React.FC<PreviewCardWithRarityProps> = ({
    type,
    count,
    url,
    cardId,
    rarityMap,
    selectedRarityId,
    onRarityChange,
    notImplemented = false,
}) => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);
    
    // Rarity selector state
    const [rarityDialogOpen, setRarityDialogOpen] = useState(false);
    const [selectedArt, setSelectedArt] = useState<string>(selectedRarityId || cardId);

    // Update selected art when selectedRarityId changes
    React.useEffect(() => {
        setSelectedArt(selectedRarityId || cardId);
    }, [selectedRarityId, cardId]);

    const hasRarityOptions = hasAlternativeArts(cardId, rarityMap);
    const alternatives = hasRarityOptions ? getAlternativeArtsForCard(cardId, rarityMap) : [];

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const target = event.currentTarget;
        const imageUrl = target.getAttribute('data-card-url');

        if (!imageUrl) return;

        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            setPreviewImage(`url(${imageUrl})`);
        }, 100);
    };

    const handlePreviewClose = () => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    };

    const handleRarityButtonClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setRarityDialogOpen(true);
    };

    const handleSelectArt = (artId: string) => {
        setSelectedArt(artId);
        onRarityChange?.(cardId, artId);
        setRarityDialogOpen(false);
    };

    const popoverConfig = (): { anchorOrigin: PopoverOrigin, transformOrigin: PopoverOrigin } => {
        return {
            anchorOrigin: {
                vertical: 'center',
                horizontal: -5,
            },
            transformOrigin: {
                vertical: 'center',
                horizontal: 'right',
            }
        };
    };

    const styles = {
        styleCard: {
            borderRadius: '0.38rem',
            position: 'relative',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '1 / 1.4',
            width: '100%',
            boxSizing: 'border-box',
        },
        cardContainer: {
            borderRadius: '0.38rem',
            width: '8rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
        },
        counterIcon: {
            position: 'absolute',
            width: '2.2rem',
            aspectRatio: '1 / 1',
            display: 'flex',
            bottom: '-5px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'white',
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            '&::before': {
                content: '""',
                position: 'absolute',
                top: '2px',
                left: '2px',
                right: '2px',
                bottom: '2px',
                backgroundColor: 'black',
                clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                zIndex: -1,
            },
        },
        rarityButton: {
            position: 'absolute',
            top: '5px',
            right: '5px',
            width: '28px',
            height: '28px',
            backgroundColor: 'rgba(255, 215, 0, 0.9)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 3,
            border: '2px solid rgba(255, 255, 255, 0.8)',
            transition: 'all 0.2s',
            '&:hover': {
                backgroundColor: 'rgba(255, 215, 0, 1)',
                transform: 'scale(1.1)',
            },
        },
        numberFont: {
            fontSize: '1.2em',
            fontWeight: '700',
            textShadow: '0px 0px 3px black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
        },
        unimplementedAlert: {
            position: 'absolute',
            top: '25%',
            left: '25%',
            pointerEvents: 'none',
            display: notImplemented ? 'flex' : 'none',
            backgroundImage: 'url(/not-implemented.svg)',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            width: '50%',
            height: '50%',
        },
        dialogContent: {
            minWidth: '300px',
            maxHeight: '400px',
            overflowY: 'auto',
        },
        artOption: {
            padding: '12px',
            margin: '8px 0',
            border: '2px solid',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s',
        },
        artOptionSelected: {
            borderColor: '#1976d2',
            backgroundColor: 'rgba(25, 118, 210, 0.08)',
        },
        artOptionDefault: {
            borderColor: '#e0e0e0',
            '&:hover': {
                borderColor: '#bdbdbd',
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
        },
    };

    return (
        <>
            <Box sx={styles.cardContainer}>
                <Box
                    sx={{ ...styles.styleCard, backgroundImage: `url(${url})` }}
                    onMouseEnter={handlePreviewOpen}
                    onMouseLeave={handlePreviewClose}
                    data-card-url={url}
                >
                    {hasRarityOptions && (
                        <Box
                            sx={styles.rarityButton}
                            onClick={handleRarityButtonClick}
                            title="Change card rarity"
                        >
                            <AutoAwesomeIcon sx={{ fontSize: '18px', color: '#000' }} />
                        </Box>
                    )}
                </Box>
                <Box sx={styles.unimplementedAlert} />

                <Box sx={styles.counterIcon}>
                    <Typography sx={styles.numberFont}>
                        {count}
                    </Typography>
                </Box>
            </Box>

            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={type}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />

            {/* Rarity Selector Dialog */}
            <Dialog
                open={rarityDialogOpen}
                onClose={() => setRarityDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Select Card Rarity
                    <IconButton onClick={() => setRarityDialogOpen(false)} size="small">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={styles.dialogContent}>
                    {/* Original card */}
                    <Box
                        sx={{
                            ...styles.artOption,
                            ...(selectedArt === cardId ? styles.artOptionSelected : styles.artOptionDefault),
                        }}
                        onClick={() => handleSelectArt(cardId)}
                    >
                        <Typography variant="subtitle1" fontWeight="bold">
                            Original
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Card ID: {cardId}
                        </Typography>
                    </Box>

                    {/* Alternative arts */}
                    {alternatives.map((art) => (
                        <Box
                            key={art.id}
                            sx={{
                                ...styles.artOption,
                                ...(selectedArt === art.id ? styles.artOptionSelected : styles.artOptionDefault),
                            }}
                            onClick={() => handleSelectArt(art.id)}
                        >
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ textTransform: 'capitalize' }}>
                                {art.rarity} Version
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Card ID: {art.id}
                            </Typography>
                        </Box>
                    ))}

                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
                        Total versions: {alternatives.length + 1} (including original)
                    </Typography>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default PreviewCardWithRarity;

