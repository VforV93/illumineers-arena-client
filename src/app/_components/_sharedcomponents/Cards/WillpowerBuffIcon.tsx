import React from 'react';
import { Box, BoxProps, Typography } from '@mui/material';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';

export type WillpowerVariant = 'amber' | 'emerald' | 'amethyst' | 'ruby' | 'sapphire' | 'steel';

interface WillpowerBuffIconProps extends Omit<BoxProps, 'component'> {
    variant: WillpowerVariant;
    number: number;
    width?: number | string;
    height?: number | string;
    className?: string;
}

// Color mappings for each variant (same as WillpowerIcon)
const variantColors = {
    amber: {
        primary: '#ffeba9',
        secondary: '#bf7e2f',
        tertiary: '#a65f2e'
    },
    emerald: {
        primary: '#a7d694',
        secondary: '#52944a',
        tertiary: '#2b5e2f'
    },
    amethyst: {
        primary: '#d5bbe1',
        secondary: '#6a536f',
        tertiary: '#5b3c62'
    },
    ruby: {
        primary: '#f8b4b2',
        secondary: '#963727',
        tertiary: '#7a2e25'
    },
    sapphire: {
        primary: '#b0e1f7',
        secondary: '#057491',
        tertiary: '#00667c'
    },
    steel: {
        primary: '#d5e2e6',
        secondary: '#708083',
        tertiary: '#546163'
    }
};

const WillpowerBuffIcon: React.FC<WillpowerBuffIconProps> = ({
    variant,
    number,
    width = '100%',
    height = '100%',
    className,
    ...boxProps
}) => {
    const colors = variantColors[variant];
    // The SVG from WillpowerBuff.svg, using primary color for all paths
    const svgContent = `
        <svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="90 60 220 280">
          <defs>
            <style>
              .cls-1 {
                fill: ${colors.secondary};
                stroke-width: 0px;
                stroke-linecap: round;
                stroke-linejoin: round;
                stroke-dasharray: 100;
                stroke-dashoffset: 100;
                stroke: ${colors.tertiary};
              }
            </style>
          </defs>
          <path class="cls-1" d="m120.1964,249.0449c4.2371-14.4546,11.3722-41.0172,9.4431-66.67-3.345-44.542-16.7728-65.4289-22.4455-73.4331l-7.4715,14.08s15.0354,15.0975,18.2847,58.3443c2.089,27.8056-8.9989,57.5355-8.9989,57.5355l11.188,10.1433Z"/>
          <path class="cls-1" d="m175.4357,86.6818l-4.2907-8.0759c-38.9972,2.9999-53.7045,11.0244-53.7045,11.0244l-5.5878,10.5315c9.1607-3.3298,30.4766-9.8811,63.583-13.48Z"/>
          <path class="cls-1" d="m279.8036,249.0449c-4.2371-14.4546-11.3722-41.0172-9.4431-66.67,3.345-44.542,16.7728-65.4289,22.4455-73.4331l7.4715,14.08s-15.0354,15.0975-18.2847,58.3443c-2.089,27.8056,8.9989,57.5355,8.9989,57.5355l-11.188,10.1433Z"/>
          <path class="cls-1" d="m224.5643,86.6818l4.2907-8.0759c38.9972,2.9999,53.7045,11.0244,53.7045,11.0244l5.5878,10.5315c-9.1607-3.3298-30.4766-9.8811-63.583-13.48Z"/>
          <path class="cls-1" d="m263.0448,182.0996c2.9409-39.127,13.9091-63.8239,20.9065-75.6242-10-3.4614-31.223-9.5955-63.086-12.8294l-2.8676,5.3969-17.9977-.5001-17.9977.5001-2.8676-5.3969c-31.863,3.2339-53.0859,9.3681-63.086,12.8294,6.9974,11.8003,17.9656,36.4972,20.9065,75.6242,1.3605,18.1041-1.247,37.8255-4.4033,53.2133l67.4482,61.1491,67.4482-61.1491c-3.1564-15.3878-5.7639-35.1092-4.4033-53.2133Z"/>
          <path class="cls-1" d="m269.2753,243.5437l-69.2753,62.8013-69.2753-62.8013c-1.0244,4.2715-2.0399,8.0274-2.9391,11.0117l72.2144,66.8388,72.2144-66.8388c-.8993-2.9843-1.9147-6.7402-2.9391-11.0117Z"/>
        </svg>
    `;

    const numberFontStyle = {
        fontSize: '1em',
        fontWeight: '700',
        textShadow: '0px 0px 3px black',
        display: 'flex',          
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
    };

    return (
        <Box
            component="div"
            sx={{
                position: 'relative',
                width,
                height,
                backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}")`,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
            className={className}
            {...boxProps}
        >
            <Typography sx={numberFontStyle}>
                {number}
            </Typography>
        </Box>
    );
};

export default WillpowerBuffIcon; 