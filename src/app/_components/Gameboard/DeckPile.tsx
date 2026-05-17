'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { useGame } from '@/app/_contexts/Game.context';
import { useCardPreview } from '@/app/_hooks/useCardPreview';
import { Box, SxProps, Typography } from '@mui/material';
import { ICardData, CardStyle } from '../_sharedcomponents/Cards/CardTypes';
import CardPreviewPopover from '../_sharedcomponents/Cards/CardPreviewPopover';
import { CDN_ENDPOINT_CATALOG, s3URLByCard } from '@/app/_utils/s3Utils';
import { registerZone, unregisterZone, zoneKey } from './_subcomponents/Animation/zoneRegistry';

interface DeckPileProps {
    cardback: string;
    cardCount: number;
    trayPlayer: string;
    /** Smaller size for mobile layout */
    compactSize?: boolean;
    sx?: SxProps;
}

export default function DeckPile({ cardback, cardCount, trayPlayer, compactSize = false, sx }: DeckPileProps) {

    const { gameState } = useGame();
    const topCardOfDeck: ICardData | undefined = gameState.players[trayPlayer]?.topCardOfDeck;
    const cardbackUrl = `${CDN_ENDPOINT_CATALOG}/${cardback}`;
    const countFontSize = compactSize ? '2rem' : '1.5rem';

    const deckZoneRef = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
        const el = deckZoneRef.current;
        if (!el || !trayPlayer) return;
        const key = zoneKey('deck', trayPlayer);
        registerZone(key, el);
        return () => unregisterZone(key);
    }, [trayPlayer]);

    const topCardUrl = topCardOfDeck ? s3URLByCard(topCardOfDeck, CardStyle.Plain, cardback) : null;

    const {
        anchorElement,
        open,
        previewImage,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: { vertical: 'center', horizontal: -5 } as never,
        defaultTransformOrigin: { vertical: 'center', horizontal: 'right' },
    });

    const handleMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
        if (!topCardUrl) return;
        handlePreviewOpen(event, `url(${topCardUrl})`);
    };

    const styles = {
        deckPile: {
            flexShrink: 0,
            width: 'fit-content',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
        },
        cardFrame: {
            width: 'auto',
            height: '100%',
            aspectRatio: '1 / 1.4',
            borderRadius: compactSize ? '0.25rem' : '0.375rem',
            overflow: 'hidden',
            backgroundColor: '#1a1a2e',
            flexShrink: 0,
            position: 'relative',
        },
        cardImageLayer: {
            width: '100%',
            height: '100%',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
        },
        deckCount: {
            position: 'absolute',
            fontSize: countFontSize,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
    };

    return (
        <>
            <Box
                ref={deckZoneRef}
                sx={{ ...styles.deckPile, ...sx } as SxProps}
                onMouseEnter={topCardUrl ? handleMouseEnter : undefined}
                onMouseLeave={topCardUrl ? handlePreviewClose : undefined}
            >
                <Box sx={styles.cardFrame as SxProps}>
                    <Box
                        sx={{
                            ...styles.cardImageLayer,
                            backgroundImage: topCardUrl
                                ? `url(${topCardUrl})`
                                : `url(${cardbackUrl})`,
                        }}
                    />
                </Box>
                <Typography sx={styles.deckCount as SxProps}>{cardCount}</Typography>
            </Box>
            <CardPreviewPopover
                open={open}
                anchorElement={anchorElement}
                onClose={handlePreviewClose}
                previewImage={previewImage}
                cardType={topCardOfDeck?.type ?? 'character'}
                anchorOrigin={popoverConfig().anchorOrigin}
                transformOrigin={popoverConfig().transformOrigin}
            />
        </>
    );
}
