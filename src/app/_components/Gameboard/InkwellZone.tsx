'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import Image from 'next/image';
import { s3TokenImageURL, s3URLByCard } from '@/app/_utils/s3Utils';
import { CardStyle } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import type { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import GameCard from '@/app/_components/_sharedcomponents/Cards/GameCard';

interface InkwellZoneProps {
    available: number;
    total: number;
    isCompact?: boolean;
    /** Carte inkwell da mostrare in modalità non-compact (tutte con GameCard InPlay) */
    cards: ICardData[];
    selectableInk?: boolean;
    isOpponent?: boolean;
    cardback: string;
}

export default function InkwellZone({
    available,
    total,
    isCompact = false,
    cards,
    selectableInk = false,
    isOpponent = false,
    cardback,
}: InkwellZoneProps) {
    // Tre gruppi: exerted true (pile), exerted false (pile), visibili con id (singole)
    const visibleUngroupedExertedTrue = cards.filter((c) => Boolean(c?.id) && c.exerted === true);
    const visibleUngroupedExertedFalse = cards.filter((c) => Boolean(c?.id) && c.exerted === false);

    const exertedTrue = cards.filter((c) => !c?.id && c.exerted === true);
    const exertedFalse = cards.filter((c) => !c?.id && c.exerted === false);

    const cardbackUrl = `/lorcana/cardbacks/card-back-${cardback}.webp`;

    const styles = {
        inkwellZone: {
            borderRadius: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 0,
            width: isCompact ? '70px' : 'auto',
            flexShrink: isCompact ? 0 : 1,
            // non-compact: bordo su tutta la zone
            ...(!isCompact && {
                border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            }),
        },
        // --- Compact: icona sopra, testo sotto ---
        inkwellCompact: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            padding: '0.35rem 0.5rem',
            marginLeft: '0.5rem',
            borderRadius: '5px',
            background: selectableInk ? 'rgba(114, 249, 121, 0.08)' : 'transparent',
            border: selectableInk ? '2px solid var(--selection-green)' : '1px solid rgba(255, 255, 255, 0.22)',
            transition: 'background-color 0.3s ease',
            width: '100%',
            height: '100%',
        },
        imageStyleCompact: {
            width: '2rem',
            height: 'auto',
            flexShrink: 0,
        },
        // --- Non-compact: carte in primo piano, count/total in basso a destra, in hover ben visibile e ingrandito ---
        nonCompactRoot: {
            right: 0,
            bottom: 0,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            padding: '0.25rem',
        },
        nonCompactCountText: {
            position: 'absolute',
            right: '0.5rem',
            bottom: '0',
            lineHeight: '1',
            pointerEvents: 'none',
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: 'clamp(1.25rem, 2.5vw, 2rem)',
            color: 'rgba(255, 255, 255, 0.35)',
            transition: 'color 0.2s ease, font-size 0.2s ease, text-shadow 0.2s ease',
        },
        // Testo count in compact (stesso font, size leggermente più grande)
        inkTextCompact: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '800',
            fontSize: '1rem',
            color: 'white',
        },
        visibleCardsContainer: {
            position: 'relative',
            zIndex: 1,
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingLeft: '0.5rem',
            gap: '0.35rem',
            overflow: 'auto',
        },
        // Altezza fissa dal ratio InPlay (367/376) per evitare stretch in flex
        gameCardWrapper: {
            width: '3rem',
            height: 'calc(3rem * 1.4)',
            borderRadius: '0.375rem',

            flexShrink: 0,
            flexGrow: 0,
            overflow: 'hidden',
            display: 'block',
            '& > div': { width: '100%', height: '100%', minHeight: 0 },
        },
        /** Pile stile DeckPile: cardback unica con numero centrale */
        pileContainer: {
            width: '4rem',
            flexShrink: 0,
            flexGrow: 0,
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative' as const,
        },
        pileCardBack: (cardbackUrl: string, exerted: boolean) => ({
            width: '3rem',
            height: 'calc(3rem * 1.4)',
            borderRadius: '0.375rem',
            backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backgroundImage: `url(${cardbackUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: exerted ? 'grayscale(100%)' : 'none',
            rotate: exerted ? '90deg' : '0deg',
            margin: exerted ? ' 0 0.5rem' : '0',
        }),
        pileCount: {
            position: 'absolute' as const,
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '0 0 8px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)',
        },
        zonePlaceholder: {
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.3)',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={styles.inkwellZone}>
            {isCompact ? (
                <Box sx={styles.inkwellCompact}>
                    <Image
                        src={s3TokenImageURL('resource-icon')}
                        alt="Inkwell"
                        style={styles.imageStyleCompact}
                        height={48}
                        width={48}
                    />
                    <Typography sx={styles.inkTextCompact}>
                        {available}/
                        <Typography component="span" sx={styles.inkTextCompact}>
                            {total}
                        </Typography>
                    </Typography>
                </Box>
            ) : (
                <Box sx={styles.nonCompactRoot}>
                    <Typography component="span" className="countTotal" sx={styles.nonCompactCountText}>
                        {available}/{total}
                    </Typography>
                    <Box sx={styles.visibleCardsContainer}>
                        {cards.length > 0 ? (
                            <>
                                {exertedTrue.length > 0 && (
                                    <Box sx={styles.pileContainer}>
                                        <Box sx={styles.pileCardBack(cardbackUrl, true)} />
                                        <Typography sx={styles.pileCount}>{exertedTrue.length}</Typography>
                                    </Box>
                                )}
                                {exertedFalse.length > 0 && (
                                    <Box sx={styles.pileContainer}>
                                        <Box sx={styles.pileCardBack(cardbackUrl, false)} />
                                        <Typography sx={styles.pileCount}>{exertedFalse.length}</Typography>
                                    </Box>
                                )}
                                {visibleUngroupedExertedTrue.map((card: ICardData) => (
                                    <Box key={card.uuid ?? card.id} sx={styles.pileCardBack(s3URLByCard(card, CardStyle.Plain), true)} >
                                    </Box>
                                ))}
                                {visibleUngroupedExertedFalse.map((card: ICardData) => (
                                    <Box key={card.uuid ?? card.id} sx={styles.pileCardBack(s3URLByCard(card, CardStyle.Plain), false)} >
                                    </Box>
                                ))}
                            </>
                        ) : (
                            <Typography sx={styles.zonePlaceholder}>Inkwell</Typography>
                        )}
                    </Box>
                </Box>
            )}
        </Box>
    );
}
