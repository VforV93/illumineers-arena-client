import React, { useEffect, useState } from 'react';
import { Box, Typography, Slider } from '@mui/material';
import { styled } from '@mui/material/styles';

// Custom styled slider matching preference button gold theme
const StarWarsSlider = styled(Slider)(({ theme }) => ({
    color: '#ae904c',
    height: 10,
    padding: '13px 0',
    '& .MuiSlider-track': {
        border: '1px solid transparent',
        background:
            'linear-gradient(#ae904c, rgb(211, 204, 25)) padding-box, linear-gradient(#404040,rgb(234, 247, 90)) border-box',
        boxShadow: '0 0 6px rgb(211, 204, 25)',
    },
    '& .MuiSlider-rail': {
        color: '#2A2A2A',
        opacity: 1,
        height: 10,
        borderRadius: 5,
        background: '#1A1A1A',
        border: '1px solid #444',
    },
    '& .MuiSlider-thumb': {
        height: 22,
        width: 22,
        background:
            'linear-gradient(#ae904c, rgb(211, 204, 25)) padding-box, linear-gradient(#404040,rgb(234, 247, 90)) border-box',
        border: '1px solid transparent',
        boxShadow: '0 0 10px rgb(211, 204, 25)',
        '&:before': {
            display: 'none',
        },
        '&:hover, &.Mui-focusVisible': {
            boxShadow: '0 0 12px rgb(234, 247, 90)',
        },
    },
}));

interface VolumeSliderProps {
    label: string;
    description: string;
    defaultValue?: number;
    onChange?: (value: number) => void;
    onChangeCommitted?: (value: number) => void;
    disabled?: boolean;
}

function VolumeSlider({ label, description, defaultValue = 75, onChange, onChangeCommitted, disabled = false }: VolumeSliderProps) {
    const [volume, setVolume] = useState(defaultValue);

    useEffect(() => {
        setVolume(disabled ? 0 : defaultValue);
    },[defaultValue, disabled]);

    const handleVolumeChange = (event: Event, newValue: number | number[]) => {
        const value = Array.isArray(newValue) ? newValue[0] : newValue;
        setVolume(value);
        onChange?.(value);
    };

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            mb: '1rem',
        },
        labelContainer: {
            display: 'flex',
            flexDirection: 'column',
            width: '13.8rem',
            mr:'2rem'
        },
        settingStyle: {
            fontSize: '1.2rem',
            fontWeight: '600',
            lineHeight: '16.8px',
            textAlign: 'left',
            textUnderlinePosition: 'from-font',
            textDecorationSkipInk: 'none',
            mb: '10px',
        },
        descriptionStyle: {
            color: '#878787',
            fontSize: '0.9rem',
            fontWeight: '500',
            lineHeight: '14px',
            textAlign: 'left',
            textUnderlinePosition: 'from-font',
            textDecorationSkipInk: 'none',
        },
        sliderContainer: {
            flex: 1,
            maxWidth: '300px',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
        },
        volumeDisplay: {
            minWidth: '40px',
            color: ' rgb(211, 204, 25)',
            fontSize: '1rem',
            fontWeight: '600',
            textAlign: 'center',
        },
    };

    return (
        <Box sx={styles.container}>
            <Box sx={styles.labelContainer}>
                <Typography sx={styles.settingStyle}>{label}</Typography>
                <Typography sx={styles.descriptionStyle}>{description}</Typography>
            </Box>
            <Box sx={styles.sliderContainer}>
                <StarWarsSlider
                    value={disabled ? 0 : volume}
                    onChange={handleVolumeChange}
                    disabled={disabled}
                    onChangeCommitted={(_, value) => onChangeCommitted?.(value as number)}
                    min={0}
                    max={100}
                    step={1}
                />
                <Typography sx={styles.volumeDisplay}>{volume}%</Typography>
            </Box>
        </Box>
    );
}

export default VolumeSlider;