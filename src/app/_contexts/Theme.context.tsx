// MUI Theme provider for Gameboard only. Used in ClientLayout when route is /GameBoard.
// Non-Gameboard UI uses shadcn/Tailwind and does not need this provider.
'use client';
import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { theme } from '../_theme/theme';

export const ThemeContextProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
        </ThemeProvider>
    );
};
