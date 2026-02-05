import React from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import type { SxProps, Theme } from '@mui/material/styles';
import StyledTextField from '@/app/_components/_sharedcomponents/_styledcomponents/StyledTextField';
import { ISetCodeMap } from '@/app/_constants/constants';


export interface SetFilterSelectProps {
    availableSets: ISetCodeMap[];
    value: string | null | undefined;
    onChange: (value: string) => void;
    size?: 'small' | 'medium';
    placeholder?: string;
    sx?: SxProps<Theme>;
}

const SetFilterSelect: React.FC<SetFilterSelectProps> = ({
    availableSets,
    value = 'All',
    onChange,
    size = 'small',
    placeholder = 'Filter by set',
    sx,
}) => {
    const setOptions = React.useMemo(
        () => ['All', ...availableSets.sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })).map((s) => s.label)],
        [availableSets]
    );

    const getSetOptionLabel = React.useCallback(
        (option: string) => {
            if (option === 'All') return 'All sets';
            const found = availableSets.find((s) => s.label === option);
            return found?.name ?? option;
        },
        [availableSets]
    );

    return (
        <Autocomplete
            size={size}
            options={setOptions}
            value={value ?? 'All'}
            onChange={(_, newValue) => {
                const nextValue = newValue || 'All';
                onChange(nextValue);
            }}
            getOptionLabel={getSetOptionLabel}
            renderInput={(params) => (
                <StyledTextField
                    {...params}
                    placeholder={placeholder}
                />
            )}
            sx={sx}
        />
    );
};

export default SetFilterSelect;

