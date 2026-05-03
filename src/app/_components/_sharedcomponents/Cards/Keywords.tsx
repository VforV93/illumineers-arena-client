import React from 'react';
import { Box } from '@mui/material';
import { Keyword, KeywordName } from './CardTypes';
import { BlackTooltip } from './BlackTooltip';

/** Title-style label: first character uppercase (JS strings have no `capitalize`). */
function capitalizeLabel(s: string): string {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
}

export interface KeywordsProps {
    keywords: Keyword[];
    isLocation?: boolean;
}

// Keyword component
interface KeywordComponentProps {
    keyword: Keyword;
    description: React.ReactNode;
    icon: string;
    isLocation?: boolean;
}

const KeywordItem: React.FC<KeywordComponentProps> = ({ keyword, description, icon, isLocation = false }) => {
    const { name, number } = keyword;
    const fullWidth = number !== undefined;

    const plusSign = keyword.name === KeywordName.Shift || keyword.name === KeywordName.Boost || keyword.name === KeywordName.UniversalShift || keyword.name === KeywordName.PuppyShift ? '' : '+';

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
        <BlackTooltip placement='top' title={<><b>{capitalizeLabel(String(name))}</b>: {description}</>}>
            <Box sx={{ ...styles.keywordBox, width: fullWidth ? full_Width : width }}>
                <Box
                    sx={{
                        ...styles.keywordIcon,
                        backgroundImage: `url(${icon})`
                    }}
                />
                {number !== undefined && (
                    <Box sx={styles.keywordText}>{plusSign}{number}</Box>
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
            {aggregatedKeywords.map((keyword, index) => {
                const key = `${keyword.name.toString()}-${index}`;
                switch (keyword.name) {
                    case KeywordName.Challenger:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={`While challenging this character gets +${keyword.number} Strength`}
                                icon="/lorcana/game/challenger.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Bodyguard:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={<>An opposing character who challenges one of your characters must choose one with <b>Bodyguard</b> (if able)</>}
                                icon="/lorcana/game/bodyguard.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Evasive:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={<>Only characters with <b>Evasive</b> can challenge this character.</>}
                                icon="/lorcana/game/evasive.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Singer:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={`This character counts as cost ${keyword.number} to sing songs.`}
                                icon="/lorcana/game/singer.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Rush:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description="This character can challenge the turn he is played."
                                icon="/lorcana/game/rush.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Support:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description="When this character quests, you may add its Strength value to another chosen character's Strength until the end of the turn."
                                icon="/lorcana/game/support.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Vanish:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description="When an opponent chooses this character for an action, banish them."
                                icon="/lorcana/game/vanish.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Resist:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={`Damage dealt to this character is reduced by ${keyword.number}.`}
                                icon="/lorcana/game/resist2.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Ward:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description="Opponents can't choose this character except to challenge."
                                icon="/lorcana/game/ward.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Reckless:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description="This character can't quest and must challenge each turn if able."
                                icon="/lorcana/game/reckless.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Boost:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
                                description={`Once during your turn, you may pay ${keyword.number} ink to put the top card of your deck facedown under this character.`}
                                icon="/lorcana/game/boost.svg"
                                isLocation={isLocation}
                            />
                        );
                    case KeywordName.Alert:
                        return (
                            <KeywordItem
                                key={key}
                                keyword={keyword}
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
