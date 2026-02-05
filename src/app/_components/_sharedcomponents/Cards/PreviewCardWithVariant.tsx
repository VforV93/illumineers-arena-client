import React, { useState } from 'react';
import { Box, Typography, PopoverOrigin, IconButton } from '@mui/material';
import { lorcanaNumberFont } from '@/app/fonts';
import CardPreviewPopover from './CardPreviewPopover';
import { ICardVariantMap, IVariantArt } from '@/app/_hooks/data/variants';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { parseSetId } from './cardUtils';
import { s3URLByCardId } from '@/app/_utils/s3Utils';
import { cardHoloStyle } from './HoloStyle';
import { BlackTooltip } from './BlackTooltip';
import { SetCodeMap } from '@/app/_constants/constants';

interface PreviewCardWithVariantProps {
    type: string;
    count: number;
    url: string;
    cardId?: string;
    variantMap?: ICardVariantMap;
    selectedVariantId?: string;
    onVariantChange?: (cardId: string, newVariantId: string, rarity: string) => void;
    notImplemented?: boolean;
    isEditMode?: boolean;
    onRemoveCard?: (cardId: string) => void;
    onIncrementCard?: (cardId: string) => void;
    onDecrementCard?: (cardId: string) => void;
}

const PreviewCardWithVariant: React.FC<PreviewCardWithVariantProps> = ({
    type,
    count,
    url,
    cardId,
    variantMap,
    selectedVariantId,
    onVariantChange,
    notImplemented = false,
    isEditMode = false,
    onRemoveCard,
    onIncrementCard,
    onDecrementCard,
}) => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

    // variant selector state
    const [variantDialogOpen, setVariantDialogOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<string>(selectedVariantId || cardId || '');

    // Update selected variant when selectedVariantId changes
    React.useEffect(() => {
        setSelectedVariant(selectedVariantId || cardId || '');
    }, [selectedVariantId, cardId]);

    const hasVariantOptions = cardId && variantMap ? _hasVariants(cardId, variantMap) : false;
    const variants = hasVariantOptions && cardId && variantMap ? _getVariantsForCard(cardId, variantMap) : [];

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

    const handleVariantButtonClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setVariantDialogOpen(true);
    };

    const handleSelectVariant = (variantId: string, rarity: string) => {
        setSelectedVariant(variantId);
        if (cardId) {
            onVariantChange?.(cardId, variantId, rarity);
        }
        setVariantDialogOpen(false);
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
        decrementButton: {
            position: 'absolute',
            bottom: '-5px',
            left: '50%',
            transform: 'translateX(calc(-50% - 2rem))',
            zIndex: 2,
        },
        incrementButton: {
            position: 'absolute',
            bottom: '-5px',
            left: '50%',
            transform: 'translateX(calc(-50% + 2rem))',
            zIndex: 2,
        },
        variantButton: {
            position: 'absolute',
            top: isEditMode ? '40px' : '5px',
            right: '5px',
            width: '28px',
            height: '28px',
            backgroundColor: 'rgba(255, 215, 0, 0.9)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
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
        dialogOverlayStyle: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        dialogStyle: {
            padding: '2rem',
            borderRadius: '15px',
            border: '2px solid transparent',
            background: 'linear-gradient(#0F1F27, #030C13) padding-box, linear-gradient(to top, #30434B, #50717D) border-box',
            width: '600px',
            maxWidth: '90%',
            maxHeight: '90vh',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
        },
        dialogTitleStyle: {
            color: 'white',
            fontSize: '1.25rem',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '1.5rem',
        },
        closeButtonStyle: {
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            color: 'white',
        },
        dialogContent: {
            overflowY: 'auto',
            flex: 1,
        },
        artOption: {
            padding: '16px',
            margin: '8px 0',
            border: '2px solid',
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
        },
        artOptionSelected: {
            borderColor: '#4FABD2',
            backgroundColor: 'rgba(79, 171, 210, 0.15)',
        },
        artOptionDefault: {
            borderColor: 'rgba(79, 171, 210, 0.3)',
            '&:hover': {
                borderColor: 'rgba(79, 171, 210, 0.6)',
                backgroundColor: 'rgba(79, 171, 210, 0.08)',
            },
        },
        cardImagePreview: {
            width: '80px',
            aspectRatio: '1 / 1.4',
            borderRadius: '6px',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            flexShrink: 0,
        },
        artOptionContent: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
        },
        footerText: {
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '0.875rem',
            textAlign: 'center',
            marginTop: '16px',
        },
        holographicTag: {
            ...cardHoloStyle,
            position: 'relative',
            display: 'inline-block',
            padding: '2px 8px',
            borderRadius: '8px',
            fontSize: '0.625rem',
            fontWeight: 'bold',
            color: 'white',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '4px',
            alignSelf: 'flex-start',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(255, 0, 0, 0.3), rgba(0, 255, 255, 0.3))',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 0 8px rgba(0, 255, 255, 0.3)',
            '&::before': {
                ...cardHoloStyle['&::before'],
                borderRadius: 'inherit',
            },
            '& > *': {
                position: 'relative',
                zIndex: 2,
            },
        },
        removeButton: {
            position: 'absolute',
            top: '5px',
            right: '5px',
            width: '28px',
            height: '28px',
            backgroundColor: 'rgba(244, 67, 54, 0.9)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 3,
            border: '2px solid rgba(255, 255, 255, 0.8)',
            transition: 'all 0.2s',
            '&:hover': {
                backgroundColor: 'rgba(244, 67, 54, 1)',
                transform: 'scale(1.1)',
            },
        },
        countControlButton: {
            width: '24px',
            height: '24px',
            minWidth: '24px',
            padding: 0,
            backgroundColor: 'rgba(79, 171, 210, 0.9)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '2px solid rgba(255, 255, 255, 0.8)',
            transition: 'all 0.2s',
            pointerEvents: 'auto',
            '&:hover': {
                backgroundColor: 'rgba(79, 171, 210, 1)',
                borderColor: 'rgba(255, 255, 255, 1)',
            },
            '&:disabled': {
                backgroundColor: 'rgba(128, 128, 128, 0.95)',
                cursor: 'not-allowed',
                pointerEvents: 'auto',
            },
        },
    };

    const isHolo = (rarity: string) => rarity === 'enchanted' || rarity === 'iconic';

    return (
        <>
            <Box sx={styles.cardContainer}>
                <Box
                    sx={{ ...styles.styleCard, backgroundImage: `url(${url})` }}
                    onMouseEnter={handlePreviewOpen}
                    onMouseLeave={handlePreviewClose}
                    data-card-url={url}
                >
                </Box>
                {isEditMode && cardId && onRemoveCard && (
                    <Box
                        sx={styles.removeButton}
                        onClick={() => onRemoveCard(cardId)}
                        onMouseEnter={handlePreviewClose}
                        onMouseLeave={handlePreviewClose}
                        title="Remove card from deck"
                    >
                        <CloseIcon sx={{ fontSize: '18px', color: '#fff' }} />
                    </Box>
                )}
                {hasVariantOptions && (
                    <Box
                        sx={styles.variantButton}
                        onClick={handleVariantButtonClick}
                        title="Change card variant"
                    >
                        <AutoAwesomeIcon sx={{ fontSize: '18px', color: '#000' }} />
                    </Box>
                )}
                <Box sx={styles.unimplementedAlert} />

                <Box 
                    sx={styles.counterIcon}
                    onMouseEnter={isEditMode ? handlePreviewClose : undefined}
                    onMouseLeave={isEditMode ? handlePreviewClose : undefined}
                >
                    <Typography sx={styles.numberFont}>
                        {count}
                    </Typography>
                </Box>

                {isEditMode && cardId && onIncrementCard && onDecrementCard && (
                    <>
                        <IconButton
                            sx={{ ...styles.countControlButton, ...styles.decrementButton }}
                            onClick={() => onDecrementCard(cardId)}
                            onMouseEnter={handlePreviewClose}
                            onMouseLeave={handlePreviewClose}
                            disabled={count <= 1}
                            title="Decrease count"
                        >
                            <RemoveIcon sx={{ fontSize: '16px', color: '#fff' }} />
                        </IconButton>
                        <IconButton
                            sx={{ ...styles.countControlButton, ...styles.incrementButton }}
                            onClick={() => onIncrementCard(cardId)}
                            onMouseEnter={handlePreviewClose}
                            onMouseLeave={handlePreviewClose}
                            disabled={count >= 4}
                            title="Increase count"
                        >
                            <AddIcon sx={{ fontSize: '16px', color: '#fff' }} />
                        </IconButton>
                    </>
                )}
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

            {/* Variant Selector Dialog */}
            {variantDialogOpen && (
                <Box sx={styles.dialogOverlayStyle} onClick={() => setVariantDialogOpen(false)}>
                    <Box sx={styles.dialogStyle} onClick={(e) => e.stopPropagation()}>
                        <IconButton
                            sx={styles.closeButtonStyle}
                            onClick={() => setVariantDialogOpen(false)}
                            aria-label="close"
                        >
                            <CloseIcon />
                        </IconButton>

                        <Typography sx={styles.dialogTitleStyle}>Select Card Variant Art</Typography>

                        <Box sx={styles.dialogContent}>
                            {variants.map((variant) => {
                                const { number, set } = extractInfoFromCardId(variant.id);
                                return (
                                    <Box
                                        key={variant.id}
                                        sx={{
                                            ...styles.artOption,
                                            ...(selectedVariant === variant.id ? styles.artOptionSelected : styles.artOptionDefault),
                                        }}
                                        onClick={() => handleSelectVariant(variant.id, variant.rarity)}
                                    >
                                        <Box
                                            sx={{
                                                ...styles.cardImagePreview,
                                                backgroundImage: `url(${s3URLByCardId(variant.id)})`,
                                            }} />
                                        <Box sx={styles.artOptionContent}>
                                            {isHolo(variant.rarity) && (
                                                <BlackTooltip title="holo effect in game" placement="right">
                                                    <Box sx={styles.holographicTag}>
                                                        <Typography sx={{ position: 'relative', zIndex: 2, fontSize: '0.625rem', fontWeight: 'bold' }}>
                                                            ✨ Holographic ✨
                                                        </Typography>
                                                    </Box>
                                                </BlackTooltip>
                                            )}
                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ color: 'white' }}>
                                                {rarityName(variant.rarity)} Version
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                                Card #{number} - {set}
                                            </Typography>
                                        </Box>
                                    </Box>
                                );
                            })}

                            <Typography sx={styles.footerText}>
                                Total versions: {variants.length}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}
        </>
    );
};

export default PreviewCardWithVariant;


const extractInfoFromCardId = (cardId: string): { number: string, set: string } => {
    const { set: setCode, number } = parseSetId(cardId);
    return { number, set: SetCodeMap[setCode as keyof typeof SetCodeMap].name };
};

const rarityName = (rarity: string): string => {
    return rarity.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};


/**
 * Get alternative arts for a specific card
 * @param cardId The card ID to look up
 * @param variantMap The variant map to search in
 * @returns Array of alternative arts or empty array
 */
const _getVariantsForCard = (cardId: string, variantMap: ICardVariantMap): IVariantArt[] => {
    const entry = variantMap.find((item) => item.id === cardId);
    return entry?.variants || [];
};

/**
 * Check if a card has alternative arts
 * @param cardId The card ID to check
 * @param variantMap The variant map to search in
 * @returns True if the card has alternative arts
 */
const _hasVariants = (cardId: string, variantMap: ICardVariantMap): boolean => {
    const arts = _getVariantsForCard(cardId, variantMap);
    return arts.length > 0;
};