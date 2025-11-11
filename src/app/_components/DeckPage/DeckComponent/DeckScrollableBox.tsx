import React from 'react';
import { Box, Typography, IconButton, SxProps, Theme } from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';

interface DeckScrollableBoxProps {
    groups: string[];
    styles: {
        mainContainerStyle: SxProps<Theme>;
    };
    renderContent: (type: string) => React.ReactNode;
    groupCount: (group: string) => number;
}

const DeckScrollableBox: React.FC<DeckScrollableBoxProps> = ({
    groups,
    styles,
    renderContent,
    groupCount
}) => {
    const [minimizedSections, setMinimizedSections] = React.useState<Record<string, boolean>>({});


    const toggleSection = (type: string) => {
        setMinimizedSections(prev => ({
            ...prev,
            [type]: !prev[type]
        }));
    };

    const mainStyles = {
        typeSection: {
            marginBottom: '2em',
        },
        typeHeader: {
            fontSize: '1em',
            fontWeight: 'bold',
            color: 'white',
            textTransform: 'capitalize',
            marginBottom: '0.5em',
            marginTop: '1em',
            paddingLeft: '0.5em',
            borderLeft: '4px solid #fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '4px',
            },
        },
        typeHeaderContent: {
            display: 'flex',
            alignItems: 'center',
            flex: 1,
        },
    };

    return (
        <Box sx={{ overflow: 'auto', height: '100%', width: '100%' }}>
            <Box sx={styles.mainContainerStyle}>
                {groups.map((group) => (
                    <Box key={group} sx={mainStyles.typeSection}>
                        <Box 
                            sx={mainStyles.typeHeader}
                            onClick={() => toggleSection(group)}
                        >
                            <Box sx={mainStyles.typeHeaderContent}>
                                <Typography>
                                    {group}s ({groupCount(group)})
                                </Typography>
                            </Box>
                            <IconButton 
                                size="small" 
                                sx={{ color: 'white', padding: '4px' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection(group);
                                }}
                            >
                                {minimizedSections[group] ? <ExpandMore /> : <ExpandLess />}
                            </IconButton>
                        </Box>
                        {!minimizedSections[group] && (
                            <Box sx={styles.mainContainerStyle}>
                                {renderContent(group)}
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default DeckScrollableBox;
