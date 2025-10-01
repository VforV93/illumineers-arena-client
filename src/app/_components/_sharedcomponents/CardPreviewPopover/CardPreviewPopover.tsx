import React from 'react';
import { Box, Popover, PopoverOrigin } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

interface CardPreviewPopoverProps {
    open: boolean;
    anchorElement: HTMLElement | null;
    onClose: () => void;
    previewImage: string | null;
    cardType: string;
    anchorOrigin?: PopoverOrigin;
    transformOrigin?: PopoverOrigin;
    children?: React.ReactNode;
}

const CardPreviewPopover: React.FC<CardPreviewPopoverProps> = ({
    open,
    anchorElement,
    onClose,
    previewImage,
    cardType,
    anchorOrigin = { vertical: 'bottom', horizontal: 'right' },
    transformOrigin = { vertical: 'top', horizontal: 'left' },
    children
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
            backgroundImage: previewImage,
            // backgroundImage set dynamically when rendering
        },
    }



    return (
        <Popover
            id="mouse-over-popover"
            sx={{ pointerEvents: 'none' }}
            open={open}
            anchorEl={anchorElement}
            onClose={onClose}
            disableRestoreFocus
            slotProps={{ paper: { sx: { backgroundColor: 'transparent' } } }}
            anchorOrigin={anchorOrigin}
            transformOrigin={transformOrigin}
        >
            <Box sx={styles.cardPreview} >
                <Box sx={styles.cardImagePreview} />
            </Box>
        </Popover>
    );
};

export default CardPreviewPopover;
