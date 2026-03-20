import React from 'react';
import { Box, Popover, PopoverOrigin } from '@mui/material';

interface CardPreviewPopoverProps {
    open: boolean;
    anchorElement: HTMLElement | null;
    onClose: () => void;
    previewImage: string | null;
    cardType: string;
    anchorOrigin?: PopoverOrigin;
    transformOrigin?: PopoverOrigin;
}

const CardPreviewPopover: React.FC<CardPreviewPopoverProps> = ({
    open,
    anchorElement,
    onClose,
    previewImage,
    cardType,
    anchorOrigin = { vertical: 'bottom', horizontal: 'right' },
    transformOrigin = { vertical: 'top', horizontal: 'left' },
}) => {
    const styles = {
        cardPreview: {
            borderRadius: '.38em',
            width: cardType === 'location' ? 'auto' : '16rem',
            height: cardType === 'location' ? '16rem' : 'auto',
            aspectRatio: cardType === 'location' ? '1.4 / 1' : '1 / 1.4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        cardImagePreview: {
            position: 'relative',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            width: '16rem',
            aspectRatio: '1 / 1.4',
            transform: cardType === 'location' ? 'rotate(90deg)' : 'none',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center center',
        },
    }



    return (
        <Popover
            id="mouse-over-popover"
            sx={{ pointerEvents: 'none' }}
            open={open}
            anchorEl={anchorElement}
            onClose={onClose}
            // Render within the DOM hierarchy to avoid MUI Modal applying `aria-hidden`
            // to large page ancestors while some element retains focus.
            disablePortal
            disableScrollLock
            disableRestoreFocus
            disableAutoFocus
            disableEnforceFocus
            slotProps={{ 
                paper: { 
                    sx: { 
                        backgroundColor: 'transparent',
                        tabIndex: -1
                    } 
                } 
            }}
            anchorOrigin={anchorOrigin}
            transformOrigin={transformOrigin}
        >
            <Box sx={styles.cardPreview} tabIndex={-1}>
                <Box 
                    sx={{
                        ...styles.cardImagePreview,
                        backgroundImage: previewImage ? previewImage : 'none'
                    }} 
                    tabIndex={-1}
                />
            </Box>
        </Popover>
    );
};

export default CardPreviewPopover;
