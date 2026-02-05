import React from 'react';
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

export interface InkColorSelectorProps {
    selectedInkColors: IInkColor[];
    onToggle: (color: IInkColor) => void;
    allInkColors?: IInkColor[];
    buttonSize?: number;
    containerSx?: SxProps<Theme>;
}

const DEFAULT_INK_COLORS: IInkColor[] = ['amber', 'emerald', 'amethyst', 'ruby', 'sapphire', 'steel'];

const InkColorSelector: React.FC<InkColorSelectorProps> = ({
    selectedInkColors,
    onToggle,
    allInkColors = DEFAULT_INK_COLORS,
    buttonSize = 45,
    containerSx,
}) => {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.25rem',
                ...containerSx,
            }}
        >
            {allInkColors.map((color) => (
                <Box
                    key={color}
                    onClick={() => onToggle(color)}
                    sx={{
                        width: `${buttonSize}px`,
                        height: `${buttonSize}px`,
                        backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        border: '2px solid transparent',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            transform: 'scale(1.1)',
                        },
                        ...(selectedInkColors.includes(color)
                            ? {
                                  filter: 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.8)) drop-shadow(0 0 8px rgba(255, 255, 255, 0.6))',
                              }
                            : {}),
                    }}
                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                />
            ))}
        </Box>
    );
};

export default InkColorSelector;

