import React from 'react';
import { Box } from '@mui/material';
import { Keyword } from './CardTypes';
import { BlackTooltip } from './BlackTooltip';

export interface KeywordsProps {
    keywords: Keyword[];
    isLocation?: boolean;
}

// Keyword component
interface KeywordComponentProps {
    title: string;
    description: React.ReactNode;
    icon: string;
    number?: number;
    fullWidth?: boolean;
    isLocation?: boolean;
}

const KeywordItem: React.FC<KeywordComponentProps> = ({ title, description, icon, number, fullWidth = false, isLocation = false }) => {
    const styles = ({
        keywordBox: {
            containerType: 'size',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            borderRadius: isLocation ? '0.375rem' : '0 0.375rem 0.375rem 0',
            paddingRight: '0.2rem',
            marginLeft: '0rem',
            // width: isLocation ? '20%' : '85%',
            height: isLocation ? '100%' : '25%',
            '&:hover': {
                marginLeft: '0.3rem',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                transform: 'scale(1.3)',
            },
        },
        keywordIcon: {
            width: '70%',
            height: isLocation ? '100%' : 'auto',
            flex: 1,
            aspectRatio: '1',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            flexShrink: 0,
        },
        keywordText: {
            width: '30%',
            fontSize: '45cqh',
            lineHeight: '100%',
            fontWeight: 600,
            color: 'white',
        },
    });

    const width = isLocation ? '20%' : '85%';
    const full_Width = isLocation ? '25%' : '100%';

    return (
        <BlackTooltip placement='top' title={<><b>{title}</b>: {description}</>}>
            <Box sx={{ ...styles.keywordBox, width: fullWidth ? full_Width : width }}>
                <Box
                    sx={{
                        ...styles.keywordIcon,
                        backgroundImage: `url(${icon})`
                    }}
                />
                {number !== undefined && (
                    <Box sx={styles.keywordText}>+{number}</Box>
                )}
            </Box>
        </BlackTooltip>
    );
};

const Keywords: React.FC<KeywordsProps> = ({ keywords, isLocation = false }) => {

    const styles = {
        keywordContainer: {
            position: 'absolute',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            flexDirection: isLocation ? 'row' : 'column',
            height: isLocation ? '20%' : '80%',
            width: isLocation ? '80%' : '35%',
            bottom: isLocation ? '34%' : '0',
            left: isLocation ? '8%' : '0',
            gap: '0.25rem',
            zIndex: 4,
        }
    };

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
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Challenger"
                                description={`While challenging this character gets +${number} Strength`}
                                icon="/lorcana/game/challenger.svg"
                                number={number}
                                fullWidth={true}
                                isLocation={isLocation}
                            />
                        );
                    case 'bodyguard':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Bodyguard"
                                description={<>An opposing character who challenges one of your characters must choose one with <b>Bodyguard</b> (if able)</>}
                                icon="/lorcana/game/bodyguard.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'evasive':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Evasive"
                                description={<>Only characters with <b>Evasive</b> can challenge this character.</>}
                                icon="/lorcana/game/evasive.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'singer':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Singer"
                                description={`This character counts as cost ${number} to sing songs.`}
                                icon="/lorcana/game/singer.svg"
                                number={number}
                                fullWidth={true}    
                                isLocation={isLocation}
                            />
                        );
                    case 'rush':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Rush"
                                description="This character can challenge the turn he is played."
                                icon="/lorcana/game/rush.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'support':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Support"
                                description="When this character quests, you may add its Strength value to another chosen character's Strength until the end of the turn."
                                icon="/lorcana/game/support.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'vanish':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Vanish"
                                description="When an opponent chooses this character for an action, banish them."
                                icon="/lorcana/game/vanish.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'resist':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Resist"
                                description={`Damage dealt to this character is reduced by ${number}.`}
                                icon="/lorcana/game/resist2.svg"
                                number={number}
                                fullWidth={true}
                                isLocation={isLocation}
                            />
                        );
                    case 'ward':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Ward"
                                description="Opponents can't choose this character except to challenge."
                                icon="/lorcana/game/ward.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'reckless':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Reckless"
                                description="This character can't quest and must challenge each turn if able."
                                icon="/lorcana/game/reckless.svg"
                                isLocation={isLocation}
                            />
                        );
                    case 'boost':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Boost"
                                description={`Once during your turn, you may pay ${number} ink to put the top card of your deck facedown under this character.`}
                                icon="/lorcana/game/boost.svg"
                                number={number}  
                                fullWidth={true}
                                isLocation={isLocation}
                            />
                        );
                    case 'alert':
                        return (
                            <KeywordItem
                                key={`${keyword}-${index}`}
                                title="Alert"
                                description={'This character can challenge as if they had Evasive.'}
                                icon="/lorcana/game/alert.svg"
                                isLocation={isLocation}
                            />
                        );
                    default:
                        return null;
                }
            })}
        </Box>
    );
};

export default Keywords;
