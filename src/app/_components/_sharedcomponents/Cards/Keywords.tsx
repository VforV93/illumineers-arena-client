import React from 'react';
import { Box, styled, TooltipProps, tooltipClasses } from '@mui/material';
import { Tooltip } from '@mui/material';
import { Keyword, KeywordName } from './CardTypes';

export interface KeywordsProps {
    keywords: Keyword[];
}

// Styled BootstrapTooltip component
const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} disableInteractive />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: 500,
        borderRadius: '0.375rem',
    },
}));

// Styles for the Keywords component
const styles = {
    keywordContainer: {
        position: 'absolute',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        flexDirection: 'column',
        height: '80%',
        width: '35%',
        bottom: '0',
        left: '0',
        gap: '0.25rem',
        zIndex: 4,
    },
    keywordBox: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: '0 0.375rem 0.375rem 0',
        paddingRight: '0.2rem',
        marginLeft: '0.2rem',
        width: '85%',
        height: '25%',
        '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            transform: 'scale(1.3)',
        },
    },
    keywordIcon: {
        width: '70%',
        // height: '100%',
        flex: 1,
        aspectRatio: '1',
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        flexShrink: 0,
    },
    keywordText: {
        width: '30%',
        fontSize: '0.75rem',
        lineHeight: '100%',
        fontWeight: 600,
        color: 'white',
    },
};

const Keywords: React.FC<KeywordsProps> = ({ keywords }) => {
    if (!keywords || keywords.length === 0) {
        return null;
    }

    const aggregatedKeywords = keywords.reduce((acc: Keyword[], { name, number }) => {
        const existingKeyword = acc.find(k => k.name === name);
        if (existingKeyword) {
            // Aggregate numbers if both exist
            if (existingKeyword.number !== undefined && number !== undefined) {
                existingKeyword.number = existingKeyword.number + number;
            } else if (number !== undefined) {
                existingKeyword.number = number;
            }
        } else {
            // Add new keyword to accumulator
            acc.push({ name, number });
        }
        return acc;
    }, [] );

    return (
        <Box sx={styles.keywordContainer}>
            {aggregatedKeywords.map(({ name: keyword, number }, index) => {
                switch (keyword) {
                    case 'challenger':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>{`Challenger +${number}`}</b>
                                    : While challenging this character gets +{number} Strength
                                </>
                            } key={index}>
                                <Box sx={{ ...styles.keywordBox, width: '100%' }}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/challenger.svg)'
                                        }}
                                    />
                                    <Box sx={styles.keywordText}>+{number}</Box>
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'bodyguard':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Bodyguard</b>
                                    : An opposing character who challenges one of your characters must choose one with <b>Bodyguard</b> (if able)
                                </>
                            } key={index}>
                                <Box sx={styles.keywordBox}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/bodyguard.svg)'
                                        }}
                                    />
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'evasive':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Evasive</b>
                                    : Only characters with <b>Evasive</b> can challenge this character.
                                </>
                            } key={index}>
                                <Box sx={styles.keywordBox}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/evasive.svg)'
                                        }}
                                    />
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'singer':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Singer</b>
                                    : This character counts as cost {number} to sing songs.
                                </>
                            } key={index}>
                                <Box sx={{ ...styles.keywordBox, width: '100%' }}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/singer.svg)'
                                        }}
                                    />
                                    <Box sx={styles.keywordText}>+{number}</Box>
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'rush':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Rush</b>
                                    : This character can challenge the turn he is played.
                                </>
                            } key={index}>
                                <Box sx={styles.keywordBox}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/rush.svg)'
                                        }}
                                    />
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'support':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Support</b>
                                    : When this character quests, you may add its Strength value to another chosen character&apos;s Strength until the end of the turn.
                                </>
                            } key={index}>
                                <Box sx={styles.keywordBox}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/support.svg)'
                                        }}
                                    />
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'vanish':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Vanish</b>
                                    : When an oponent chooses this character for an action, banish them.
                                </>
                            } key={index}>
                                <Box sx={styles.keywordBox}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/vanish.svg)'
                                        }}
                                    />
                                </Box>
                            </BootstrapTooltip>
                        );
                    case 'resist':
                        return (
                            <BootstrapTooltip placement='top' title={
                                <>
                                    <b>Resist</b>
                                    : Damage dealt to this character is reduced by {number}.
                                </>
                            } key={index}>
                                <Box sx={{ ...styles.keywordBox, width: '100%' }}>
                                    <Box
                                        sx={{
                                            ...styles.keywordIcon,
                                            backgroundImage: 'url(/lorcana/game/resist2.svg)'
                                        }}
                                    />
                                    <Box sx={styles.keywordText}>+{number}</Box>
                                </Box>
                            </BootstrapTooltip>
                        );
                    default:
                        return null;
                }
            })}
        </Box>
    );
};

export default Keywords;
