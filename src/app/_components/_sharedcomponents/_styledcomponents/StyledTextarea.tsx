import React from 'react';
import { TextField } from '@mui/material';

interface IStyledTextareaProps {
    variant?: 'outlined' | 'filled' | 'standard';
    fullWidth?: boolean;
    value?: string | null;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    errorMessage?: string;
    rows?: number;
    minRows?: number;
    maxRows?: number;
    [key: string]: unknown;
}

const StyledTextarea: React.FC<IStyledTextareaProps> = ({
    errorMessage,
    rows = 4,
    minRows,
    maxRows,
    ...props
}) => {
    return (
        <TextField
            variant="outlined"
            fullWidth
            multiline
            rows={rows}
            minRows={minRows}
            maxRows={maxRows}
            error={!!errorMessage}
            helperText={errorMessage || ''}
            {...props}
        />
    );
};

export default StyledTextarea; 