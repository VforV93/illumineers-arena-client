import React, { useId, useMemo } from 'react';
import { Box, Popper } from '@mui/material';
import type { PopoverOrigin } from '@mui/material';
import type { PopperPlacementType } from '@mui/material/Popper';
import type { Options } from '@popperjs/core';
import { viewport } from '@popperjs/core';

/** Stable references — inline objects in JSX made MUI Popper destroy/recreate every parent re-render (e.g. grid selection), which broke scroll tracking. */
const CARD_PREVIEW_POPPER_OPTIONS: Pick<Options, 'strategy'> = { strategy: 'fixed' };

/**
 * With `strategy: 'fixed'`, clipping against scroll parents (`clippingParents`) can mismatch the
 * visible viewport vs MUI Popover. Merge modifiers after MUI defaults so flip/preventOverflow use
 * viewport bounds — same practical behavior as Popover staying on-screen.
 */
const CARD_PREVIEW_POPPER_MODIFIERS: NonNullable<Options['modifiers']> = [
    { name: 'offset', options: { offset: [0, 8] } },
    {
        name: 'preventOverflow',
        options: {
            boundary: viewport,
            altAxis: true,
            padding: 8,
        },
    },
    {
        name: 'flip',
        options: {
            boundary: viewport,
            padding: 8,
            fallbackPlacements: ['right', 'left', 'bottom', 'top'],
        },
    },
];

interface CardPreviewPopoverProps {
    open: boolean;
    anchorElement: HTMLElement | null;
    /** Kept for call-site compatibility; hover state is cleared by the parent on mouse leave. */
    onClose?: () => void;
    previewImage: string | null;
    cardType: string;
    /** When set, used directly. Otherwise derived from `anchorOrigin` + `transformOrigin` (MUI Popover semantics). */
    placement?: PopperPlacementType;
    /** Optional; combined with `transformOrigin` to derive `placement` when `placement` is omitted. */
    anchorOrigin?: PopoverOrigin;
    transformOrigin?: PopoverOrigin;
}

function normalizeHorizontal(h: PopoverOrigin['horizontal']): 'left' | 'center' | 'right' {
    if (typeof h === 'number') {
        if (h < 0) return 'left';
        if (h > 0) return 'right';
        return 'center';
    }
    return h;
}

function normalizeVertical(v: PopoverOrigin['vertical']): 'top' | 'center' | 'bottom' {
    if (typeof v === 'number') {
        if (v < 0) return 'top';
        if (v > 0) return 'bottom';
        return 'center';
    }
    return v;
}

/** Maps MUI Popover anchor/transform origins to a Popper placement (approximate; Popper uses element box, not corner points). */
function popoverOriginsToPlacement(
    anchor?: PopoverOrigin,
    transform?: PopoverOrigin
): PopperPlacementType {
    if (!anchor || !transform) return 'left';

    const ah = normalizeHorizontal(anchor.horizontal);
    const th = normalizeHorizontal(transform.horizontal);
    const av = normalizeVertical(anchor.vertical);
    const tv = normalizeVertical(transform.vertical);

    if (ah === 'right' && th === 'left') return 'right';
    if (ah === 'left' && th === 'right') return 'left';
    if (av === 'bottom' && tv === 'top') return 'bottom';
    if (av === 'top' && tv === 'bottom') return 'top';

    return 'left';
}

const CardPreviewPopover: React.FC<CardPreviewPopoverProps> = ({
    open,
    anchorElement,
    previewImage,
    cardType,
    placement: placementProp,
    anchorOrigin,
    transformOrigin,
}) => {
    const placement = useMemo(
        () => placementProp ?? popoverOriginsToPlacement(anchorOrigin, transformOrigin),
        [placementProp, anchorOrigin, transformOrigin]
    );
    const popoverId = useId();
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
    };

    return (
        <Popper
            id={popoverId}
            open={open && Boolean(anchorElement)}
            anchorEl={anchorElement}
            placement={placement}
            /** Viewport-fixed strategy; options/modifiers must stay referentially stable (see module-level constants). */
            popperOptions={CARD_PREVIEW_POPPER_OPTIONS}
            /** Popper does not use MUI Modal / ModalManager, so it never applies `aria-hidden` to the Radix dialog or other ancestors (unlike `Popover`). */
            modifiers={CARD_PREVIEW_POPPER_MODIFIERS}
            sx={{ pointerEvents: 'none', zIndex: 2100 }}
        >
            <Box sx={styles.cardPreview} tabIndex={-1}>
                <Box
                    sx={{
                        ...styles.cardImagePreview,
                        backgroundImage: previewImage ? previewImage : 'none',
                    }}
                    tabIndex={-1}
                />
            </Box>
        </Popper>
    );
};

export default CardPreviewPopover;
