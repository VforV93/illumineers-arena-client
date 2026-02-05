import React from 'react';
import { SxProps, TextField, TextFieldProps, Theme } from '@mui/material';

type IStyledTextFieldProps = TextFieldProps & {
    errorMessage?: string;
}

const baseTextFieldSx: SxProps<Theme> = {
    backgroundColor: '#3B4252',
    borderRadius: '5px',
    '& .MuiInputBase-input': {
        color: '#fff',
    },
    '& .MuiInputBase-input::placeholder': {
        color: '#B0B0B0',
        opacity: 0.7,
    },
    '& .MuiOutlinedInput-root': {
        color: '#fff',
    },
    '& .MuiSvgIcon-root': {
        color: '#fff',
    },
    '& .MuiAutocomplete-input': {
        textAlign: 'left !important',
    },
};

const StyledTextField: React.FC<IStyledTextFieldProps> = ({
    errorMessage,
    helperText,
    error,
    fullWidth,
    variant,
    sx,
    ...rest
}) => {
    const hasErrorMessage = Boolean(errorMessage);

    return (
        <TextField
            variant={variant ?? 'outlined'}
            fullWidth={fullWidth ?? true}
            error={hasErrorMessage || Boolean(error)}
            helperText={errorMessage ?? helperText}
            sx={{ ...baseTextFieldSx, ...(sx as object) }}
            {...rest}
        />
    );
};

export default StyledTextField;
