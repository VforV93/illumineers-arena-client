import React from 'react';
import { Box, Typography, PopoverOrigin } from '@mui/material';
import { lorcanaNumberFont } from '@/app/fonts';
import CardPreviewPopover from '../CardPreviewPopover';

interface PreviewCardProps {
    type: string;
    count: number;
    url: string;
    notImplemented?: boolean;
}

const PreviewCard: React.FC<PreviewCardProps> = ({
    type,
    count,
    url,
    notImplemented = false,
}) => {
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<number | undefined>(undefined);
    const open = Boolean(anchorElement);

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
            // border: '2px solid transparent',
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
        cardPreview: {
            borderRadius: '.38em',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            aspectRatio: '1 / 1.4',
            width: '16rem',
        },
    }

    return (
        <>
            <Box sx={styles.cardContainer}>
                <Box
                    sx={{ ...styles.styleCard, backgroundImage: `url(${url})` }}
                    onMouseEnter={handlePreviewOpen}
                    onMouseLeave={handlePreviewClose}
                    data-card-url={url}
                />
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
        </>
    );
};

export default PreviewCard;

