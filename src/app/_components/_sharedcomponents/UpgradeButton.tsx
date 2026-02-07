import React from 'react';
import { Box, Button, Link } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { KOFI_LINK } from '@/app/_utils/commonStrings';

type UpgradeButtonProps = {
    label?: string;
    sx?: SxProps<Theme>;
};

const UpgradeButton: React.FC<UpgradeButtonProps> = ({ label = 'Upgrade', sx }) => {
    return (
        <Link
            href={KOFI_LINK}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none' }}
        >
            <Button
                variant="contained"
                sx={{
                    backgroundColor: '#2F7DB680',
                    color: '#fff',
                    textTransform: 'none',
                    borderRadius: '5px',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.875rem',
                    minWidth: 'auto',
                    height: 'fit-content',
                    '&:hover': {
                        backgroundColor: '#2F7DB6',
                    },
                    ...sx,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img
                        src="/kofi_icon.svg"
                        alt="Ko-fi"
                        style={{ width: '16px', height: '16px' }}
                    />
                    {label}
                </Box>
            </Button>
        </Link>
    );
};

export default UpgradeButton;

