import React, { useState, useEffect } from 'react';
import { Checkbox, Box } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

interface PreferenceCheckboxProps {
    onChange?: (checked: boolean) => void;
    defaultChecked?: boolean;
    disabled?: boolean;
}

function PreferenceCheckbox({ onChange, defaultChecked = false, disabled = false }: PreferenceCheckboxProps) {
    const [isChecked, setIsChecked] = useState(defaultChecked);

    // Update internal state when defaultChecked changes
    useEffect(() => {
        setIsChecked(defaultChecked);
    }, [defaultChecked]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled) return; // Don't allow change when disabled

        const newChecked = event.target.checked;
        setIsChecked(newChecked);
        onChange?.(newChecked);
    };

    const baseBoxStyle = {
        p: '0px',
        width: '1.5rem',
        height: '1.5rem',
        borderRadius: 1,
        border: '1px solid transparent',
        background: disabled
            ? '#404040'
            : 'linear-gradient(#ae904c, #ae904c) padding-box, linear-gradient(#404040,rgb(234, 247, 90)) border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.7 : 1,
        transition: 'background 0.15s ease-in-out, opacity 0.15s ease-in-out',
    } as const;

    return (
        <Checkbox
            sx={{ pl: '0px' }}
            checked={isChecked}
            onChange={handleChange}
            disabled={disabled}
            // Unchecked icon
            icon={
                <Box sx={baseBoxStyle} />
            }
            // Checked icon
            checkedIcon={
                <Box
                    sx={baseBoxStyle}
                >
                    <CheckIcon sx={{
                        fontSize: 18,
                        color: disabled ? '#A0A0A0' : '#FFFFFF'
                    }} />
                </Box>
            }
        />
    );
}

export default PreferenceCheckbox;