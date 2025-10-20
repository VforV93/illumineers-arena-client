import React from 'react';
import { Box, keyframes, useMediaQuery, useTheme } from '@mui/material';
import { debugBorder } from '@/app/_utils/debug';
import useScreenOrientation from '@/app/_utils/useScreenOrientation';
import GameCard from '../_sharedcomponents/Cards/GameCard';
import { ICardData, CardStyle } from '../_sharedcomponents/Cards/CardTypes';
import { ICardDataWithFade, LocationGroup } from './_subcomponents/useHandleCards';

interface PlayerGridProps {
    characters: ICardDataWithFade[];
    items: ICardDataWithFade[];
    locations: ICardDataWithFade[];
    newShiftedParentIds: Set<string>;
    locationsGrouped: LocationGroup[];
}

type ColumnsNumber = {
    item: number;
    character: number;
    total: number;
};

const PlayerGrid: React.FC<PlayerGridProps> = ({
    characters,
    items,
    locations,
    newShiftedParentIds,
    locationsGrouped
}) => {
    const { isPortrait } = useScreenOrientation();
    const theme = useTheme();
    const isXs = useMediaQuery(theme.breakpoints.only('xs'));
    const isSm = useMediaQuery(theme.breakpoints.only('sm'));
    const isMd = useMediaQuery(theme.breakpoints.only('md'));
    const isLg = useMediaQuery(theme.breakpoints.only('lg'));
    const isXl = useMediaQuery(theme.breakpoints.only('xl'));
    const isXxl = useMediaQuery(theme.breakpoints.only('xxl'));
    const isXxxl = useMediaQuery(theme.breakpoints.only('xxxl'));

    const columnsnumberLandscape = {
        xs: { item: 1, character: 6, total: 7 },
        sm: { item: 1, character: 6, total: 8 },
        md: { item: 1, character: 8, total: 10 },
        lg: { item: 2, character: 8, total: 10 },
        xl: { item: 3, character: 10, total: 14 },
        xxl: { item: 3, character: 10, total: 14 },
        xxxl: { item: 3, character: 10, total: 14 },
    };

    const columnsnumberPortrait = {
        xs: { item: 1, character: 4, total: 5 },
        sm: { item: 1, character: 6, total: 8 },
        md: { item: 1, character: 8, total: 10 },
        lg: { item: 1, character: 10, total: 11 },
        xl: { item: 1, character: 10, total: 12 },
    };

    const columnsNumber = isPortrait ? columnsnumberPortrait : columnsnumberLandscape;

    // Get current column number based on breakpoint
    const getCurrentColumnNumber = (): ColumnsNumber => {
        if (isXxxl) return ('xxxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxxl : columnsNumber.xl);
        if (isXxl) return ('xxl' in columnsNumber ? (columnsNumber as typeof columnsnumberLandscape).xxl : columnsNumber.xl);
        if (isXl) return columnsNumber.xl;
        if (isLg) return columnsNumber.lg;
        if (isMd) return columnsNumber.md;
        if (isSm) return columnsNumber.sm;
        if (isXs) return columnsNumber.xs;
        return columnsNumber.lg; // fallback
    };

    const currentColumnNumber = getCurrentColumnNumber();

    const dropCardAnimation = keyframes`
        0% {
            transform: translateY(-80px) scale(0.95) rotateX(15deg);
            opacity: 0;
            box-shadow: 0 0 0 rgba(255,255,255,0);
        }
        60% {
            transform: translateY(5px) scale(1.02);
            opacity: 1;
            box-shadow: 0 25px 40px rgba(255,255,255,0.3);
        }
        80% {
            transform: translateY(0) scale(1);
            opacity: 1;
            box-shadow: 0 25px 40px rgba(255,255,255,0.3);
        }
        100% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
    `;

    const locationSpace = locationsGrouped.length > 0 ? 1 : 0;
    const repartitionSpace = {
        character: currentColumnNumber.total - (locationSpace * 2) - Math.min(items.length, currentColumnNumber.item),
        item: Math.min(items.length, currentColumnNumber.item),
        location: locationSpace,
        total: currentColumnNumber.total,
    }

    const styles = {
        playerGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gridTemplateColumns: `${locationSpace > 0 ? locationSpace * 2 + 'fr' : ''} repeat(${repartitionSpace.character}, 1fr) ${repartitionSpace.item > 0 ? repartitionSpace.item : 0}fr`,
            gridTemplateRows: '1fr 1fr',
            gridRow: '1 / 5',
            gridAutoFlow: 'row dense',
            gap: '0.3rem',
            paddingLeft: '0.2rem',
            flex: 1,
            padding: '0.1rem',
        },
        playerCharactersGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            paddingTop: '0.2rem',
            direction: 'ltr',
            gridTemplateColumns: `repeat(${repartitionSpace.character}, 1fr)`,
            gridAutoFlow: 'row dense',
            gridRow: '1 / 5',
            gridColumn: `${locationSpace + 1} / ${repartitionSpace.character + locationSpace + 1}`,
            alignContent: 'start',
            justifyContent: 'start',
            overflow: 'hidden scroll',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            '& > .location': {
                gridColumn: characters.length > 0 ? 'auto' : 'span 2',
                height: characters.length > 0 ? '80%' : '100%',
            },
        },
        playerItemsGridStyle: {
            ...debugBorder('blue'),
            display: 'grid',
            gap: '0.3rem',
            padding: '0.2rem',
            gridTemplateColumns: `repeat(${repartitionSpace.item}, 1fr)`,
            // gridTemplateRows: 'repeat(2, 1fr)',
            gridRow: '1 / 5',
            gridColumn: repartitionSpace.character + (locationsGrouped.length > 0 ? 1 : 0) + (items.length > 0 ? 1 : 0),
            alignContent: 'start',
            overflow: 'hidden scroll',
            // width: 'min-content',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
        },
        playerLocationsGridStyle: {
            ...debugBorder('blue'),
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            gap: '25%',
            padding: '0.2rem',
            paddingTop: '15%',
            direction: 'ltr',
            gridRow: '1 / 5',
            gridColumn: '1',
            alignContent: 'start',
            justifyContent: 'start',
            borderRadius: '0.5rem',
            border: '2px solid rgba(0, 0, 0, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            overflow: 'scroll',
        },
        locationGroupBox: {
            display: 'flex',
            position: 'relative',
            flexDirection: 'column',
            gap: '0.3rem',
            margin: '0 auto',
            height: 'fit-content',
        },
        locationCharactersRow: {
            display: 'grid',
            position: 'absolute',
            top: '-25%',
            left: '0',
            right: '0',
            zIndex: 10,
            pointerEvents: 'none',
            gridAutoFlow: 'column',
            gridAutoColumns: '46%',
            gridTemplateRows: '1fr',
            columnGap: '0.3rem',
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '0.2rem 0',
            // Ensure nice scroll behavior without affecting parent height
            msOverflowStyle: 'none',
            scrollbarWidth: 'thin',
        },
        // Animation styles for shifted card entrance
        shiftedCardAnimation: {
            pointerEvents: 'auto',
            animation: `${dropCardAnimation} 1s ease forwards`,
            borderRadius: '0.5rem',
            // '@keyframes dropCard': {
            //     '0%': {
            //         transform: 'translateY(-80px) scale(0.95) rotateX(15deg)',
            //         opacity: 0,
            //         boxShadow: '0 0 0 rgba(255,255,255,0)',
            //     },
            //     '60%': {
            //         transform: 'translateY(5px) scale(1.02)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '80%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //         boxShadow: '0 25px 40px rgba(255,255,255,0.3)', // glow
            //     },
            //     '100%': {
            //         transform: 'translateY(0) scale(1)',
            //         opacity: 1,
            //     },
            // },
        },
    };

    return (
        <Box sx={styles.playerGridStyle}>
            {(
                <Box sx={styles.playerCharactersGridStyle}>
                    {locations.map((card: ICardDataWithFade) => (
                        <Box key={card.uuid} className={'location'}>
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </Box>
                    ))}
                    {characters.map((card: ICardDataWithFade) => (
                        <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : {}}>
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </Box>
                    ))}
                </Box>
            )}
            {items.length > 0 && (
                <Box sx={styles.playerItemsGridStyle}>
                    {items.map((card: ICardDataWithFade) => (
                        <Box key={card.uuid}>
                            <GameCard
                                key={card.uuid}
                                card={card}
                                subcards={card.subcards}
                                cardStyle={CardStyle.InPlay}
                                isFading={card.isFading}
                            />
                        </Box>
                    ))}
                </Box>
            )}
            {locationsGrouped.length > 0 && (
                <Box sx={styles.playerLocationsGridStyle}>
                    {locationsGrouped.map(({ location, characters }) => (
                        <Box key={location.uuid} sx={styles.locationGroupBox}>
                            {characters.length > 0 && (
                                <Box sx={styles.locationCharactersRow}>
                                    {characters.map((card: ICardDataWithFade) => (
                                        <Box key={card.uuid} sx={newShiftedParentIds.has(card.uuid) ? styles.shiftedCardAnimation : { pointerEvents: 'auto', marginBottom: '0.5rem' }}>
                                            <GameCard
                                                key={card.uuid}
                                                card={card}
                                                subcards={card.subcards}
                                                cardStyle={CardStyle.InPlay}
                                                isFading={card.isFading}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            )}
                            <Box>
                                <GameCard
                                    key={location.uuid}
                                    card={location}
                                    subcards={characters.map((character: ICardData) => character).flat()}
                                    cardStyle={CardStyle.InPlay}
                                    isFading={location.isFading}
                                />
                            </Box>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default PlayerGrid;
