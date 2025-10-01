import React, { useRef } from 'react';
import { Card, Box, Typography } from '@mui/material';
import Image from 'next/image';
import { s3TokenImageURL, s3CardImageURL } from '@/app/_utils/s3Utils';
import { debugBorder } from '@/app/_utils/debug';
import { IResourcesProps } from '@/app/_components/Gameboard/GameboardTypes';
import { useGame } from '@/app/_contexts/Game.context';
import { usePopup } from '@/app/_contexts/Popup.context';
import { PopupSource } from '@/app/_components/_sharedcomponents/Popup/Popup.types';

import { CardStyle, ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import CardPreviewPopover from '@/app/_components/_sharedcomponents/CardPreviewPopover';

/**
 * Determines if resources should use column style based on screen size and orientation
 */
// const useResourceLayout = () => {
//     const theme = useTheme();
//     const { isPortrait } = useScreenOrientation();

//     // use desktopHD (1600px) as breakpoint for going 'narrow'
//     const isSmallScreen = useMediaQuery(theme.breakpoints.down('desktopHD'));
//     // Never use column style in portrait mode, regardless of screen size
//     // In landscape, use column style only on smaller screens
//     const shouldUseColumnStyle = !isPortrait && isSmallScreen;

//     return { shouldUseColumnStyle, isPortrait };
// };

const Inkwell: React.FC<IResourcesProps> = ({
    trayPlayer
}) => {
    const { gameState, connectedPlayer } = useGame();
    const { togglePopup, popups } = usePopup();
    const containerRef = useRef<HTMLDivElement>(null);
    // const { shouldUseColumnStyle, isPortrait } = useResourceLayout();

    const {
        anchorElement,
        open,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
        previewImage
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: {
            vertical: connectedPlayer != trayPlayer ? 'top' : 'bottom',
            horizontal: 'right',
        },
        defaultTransformOrigin: {
            vertical: connectedPlayer != trayPlayer ? 'top' : 'bottom',
            horizontal: 'left',
        }
    });

    const availableInk = gameState.players[trayPlayer].availableInk;
    const totalInk = gameState.players[trayPlayer].cardPiles.inkwell.length;
    const selectableInk = gameState.players[trayPlayer].cardPiles.inkwell.some((item: { selectable: boolean }) => item.selectable === true);

    const inkwellCards = gameState.players[trayPlayer].cardPiles.inkwell as ICardData[];
    const visibleCards: ICardData[] = inkwellCards.filter((item) => Boolean(item.id));

    const handleResourceToggle = () => {
        const playerName = connectedPlayer != trayPlayer ? 'Your Opponent\'s' : 'Your';
        const existingPopup = popups.find(popup => popup.uuid === `${trayPlayer}-resources`);

        if (existingPopup && existingPopup.source === PopupSource.PromptState) {
            // TODO: allow game propt to be toggled
            // const { type, ...restData } = existingPopup
            // togglePopup(type, {
            //     ...restData
            // });
        } else {
            togglePopup('pile', {
                uuid: `${trayPlayer}-inkwell`,
                title: `${playerName} Inkwell`,
                cards: gameState?.players[trayPlayer]?.cardPiles['inkwell'],
                source: PopupSource.User,
                buttons: null
            })
        }
    }

    // ------------------------STYLES------------------------//
    const styles = {
        cardStyle: {
            width: '70%',
            maxHeight: '100%',
            background: selectableInk ? 'rgba(114, 249, 121, 0.08)' : 'transparent',
            display: 'flex',
            position: 'relative',
            borderRadius: '5px',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'background-color 0.3s ease',
            padding: '0.8rem',
            overflow: 'visible',
            cursor: 'pointer',
            border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            ...(!selectableInk && debugBorder('purple')),
            '&:hover': {
                background:
                    trayPlayer === connectedPlayer
                        ? 'rgba(255, 255, 255, 0.1)'
                        : 'rgba(0, 0, 0, 0.4)',
            },
        },

        imageStyle: {
            width: '2rem',
            height: 'auto',
            alignSelf: 'auto',
        },
        outerBoxStyle: {
            ...debugBorder('red'),
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
            gap: '0.25rem',
        },
        boxStyle: {
            ...debugBorder('green'),
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
            position: 'relative',
            gap: '0.5rem',
            zIndex: 1,
        },
        availableInkText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(0.8rem, 0.6rem + 0.6vw, 1.5rem)',
            color: 'white',
        },
        totalInkText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(0.8rem, 0.6rem + 0.6vw, 1.5rem)',
            color: 'white',
        },
        visibleCardsContainer: {
            width: '30%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
        },
        visibleCardThumb: {
            width: '3rem',
            aspectRatio: '1',
            borderRadius: '.38em',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            boxShadow: '0 0 6px rgba(0,0,0,0.6)',
        },
        inkBorderLeft: {
            background: `
            url('border-res-lt.svg') no-repeat left top,
            url('border-res-lb.svg') no-repeat left bottom`,
            mixBlendMode: 'soft-light',
            width: '100%',
            height: '100%',
            position: 'absolute',
            pointerEvents: 'none',
            zIndex: 2, // above the pseudo-element
        },
        inkBorderRight: {
            background: `
            url('border-res-rt.svg') no-repeat right top,
            url('border-res-rb.svg') no-repeat right bottom`,
            mixBlendMode: 'soft-light',
            width: '100%',
            height: '100%',
            position: 'absolute',
            pointerEvents: 'none',
            zIndex: 2, // above the pseudo-element
        },
    };


    return (
        <Box sx={styles.outerBoxStyle}>
            <Card
                ref={containerRef}
                sx={styles.cardStyle}
                onClick={handleResourceToggle}
            >

                <Box sx={styles.boxStyle}>
                    <Image
                        src={s3TokenImageURL('resource-icon')}
                        alt="Inkwell Icon"
                        style={styles.imageStyle}
                        height={54}
                        width={54}
                    />
                    <Typography sx={styles.availableInkText}>
                        {availableInk}/
                        <Typography component={'span'} sx={styles.totalInkText}>{totalInk}</Typography>
                    </Typography>
                </Box>

            </Card>
            <Box sx={styles.visibleCardsContainer}>
                {visibleCards.length > 0 && (
                    visibleCards.slice(-3).map((card: ICardData) => (
                        <Box
                            key={card.id}
                            sx={{
                                ...styles.visibleCardThumb,
                                backgroundImage: `url(${s3CardImageURL(card, CardStyle.InPlay)})`
                            }}
                            onMouseEnter={(event) => handlePreviewOpen(event, `url(${s3CardImageURL(card)})`)}
                            onMouseLeave={handlePreviewClose}
                        />
                    ))
                )}
            </Box>

            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                cardType={'character'}
                previewImage={previewImage}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />

        </Box>
    );
};

export default Inkwell;
