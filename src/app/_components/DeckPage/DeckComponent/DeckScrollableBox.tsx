import React from 'react';
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface DeckScrollableBoxProps {
    groups: string[];
    /** Tailwind class for the main container and each section content (e.g. "flex flex-wrap gap-4 p-4 text-wrap"). When set, MUI is not used. */
    mainContainerClassName?: string;
    /** MUI sx for the main container (used when mainContainerClassName not set). */
    styles?: {
        mainContainerStyle?: SxProps<Theme>;
    };
    renderContent: (type: string) => React.ReactNode;
    groupCount: (group: string) => number;
}

const DeckScrollableBox: React.FC<DeckScrollableBoxProps> = ({
    groups,
    mainContainerClassName,
    styles,
    renderContent,
    groupCount,
}) => {
    const [minimizedSections, setMinimizedSections] = React.useState<Record<string, boolean>>({});

    const toggleSection = (type: string) => {
        setMinimizedSections((prev) => ({
            ...prev,
            [type]: !prev[type],
        }));
    };

    const useTailwind = Boolean(mainContainerClassName);

    return (
        <div className="min-h-0 w-full flex-1 overflow-auto">
            {useTailwind ? (
                <div className={mainContainerClassName}>
                    {groups.map((group) => (
                        <div key={group} className="mb-8">
                            <button
                                type="button"
                                onClick={() => toggleSection(group)}
                                className="flex w-full cursor-pointer items-center justify-between rounded border-l-4 border-white py-2 pl-2 pr-2 text-left text-base font-bold capitalize text-white hover:bg-white/10"
                            >
                                <span>
                                    {group}s ({groupCount(group)})
                                </span>
                                <span className="p-1 text-white">
                                    {minimizedSections[group] ? (
                                        <ChevronDown className="h-4 w-4" />
                                    ) : (
                                        <ChevronUp className="h-4 w-4" />
                                    )}
                                </span>
                            </button>
                            {!minimizedSections[group] && (
                                <div className={mainContainerClassName}>{renderContent(group)}</div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <Box sx={styles?.mainContainerStyle}>
                    {groups.map((group) => (
                        <Box key={group} sx={{ marginBottom: '2em', alignSelf: 'flex-start' }}>
                            <Box
                                sx={{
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
                                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px' },
                                }}
                                onClick={() => toggleSection(group)}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                    <span>
                                        {group}s ({groupCount(group)})
                                    </span>
                                </Box>
                                <button
                                    type="button"
                                    className="p-1 text-white"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleSection(group);
                                    }}
                                >
                                    {minimizedSections[group] ? (
                                        <ChevronDown className="h-4 w-4" />
                                    ) : (
                                        <ChevronUp className="h-4 w-4" />
                                    )}
                                </button>
                            </Box>
                            {!minimizedSections[group] && (
                                <Box sx={styles?.mainContainerStyle}>{renderContent(group)}</Box>
                            )}
                        </Box>
                    ))}
                </Box>
            )}
        </div>
    );
};

export default DeckScrollableBox;
