import React from 'react';
import { Box, BoxProps, Typography } from '@mui/material';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';

export type StrengthVariant = 'amber' | 'emerald' | 'amethyst' | 'ruby' | 'sapphire' | 'steel';

interface StrengthBuffIconProps extends Omit<BoxProps, 'component'> {
    variant: StrengthVariant;
    number: number;
    width?: number | string;
    height?: number | string;
    className?: string;
}

// Color mappings for each variant (same as StrengthIcon)
const variantColors = {
    amber: {
        primary: '#f3b413',
        secondary: '#8e4923',
        tertiary: '#ffdda2'
    },
    emerald: {
        primary: '#689f4a',
        secondary: '#114115',
        tertiary: '#bbd8a3'
    },
    amethyst: {
        primary: '#927a9b',
        secondary: '#30203c',
        tertiary: '#d0c3da'
    },
    ruby: {
        primary: '#e9b6ba',
        secondary: '#5a352d',
        tertiary: '#d22138'
    },
    sapphire: {
        primary: '#05addd',
        secondary: '#bedfea',
        tertiary: '#155e6a'
    },
    steel: {
        primary: '#9daaad',
        secondary: '#dce0e6',
        tertiary: '#3a494b'
    }
};

const StrengthBuffIcon: React.FC<StrengthBuffIconProps> = ({
    variant,
    number,
    width = '100%',
    height = '100%',
    className,
    ...boxProps
}) => {
    const colors = variantColors[variant];
    // The SVG from StrengthBuff.svg, using secondary for fill and tertiary for stroke
    const svgContent = `
        <svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="60 60 280 280">
          <defs>
            <style>
              .cls-1 {
                fill: ${colors.primary};
                stroke-width: 0px;
                stroke-linecap: round;
                stroke-linejoin: round;
                stroke-dasharray: 100;
                stroke-dashoffset: 100;
                stroke: ${colors.tertiary};
              }
            </style>
          </defs>
          <path class="cls-1" d="m283.2722,238.1225l38.1208-38.1214-38.1208-38.1222c2.4326-22.3668,5.4731-44.8483,5.5256-45.2234l.8543-6.3109-6.3087.8565c-.3746.0512-22.855,3.093-45.2215,5.5265l-38.1197-38.1217-38.1219,38.1217c-22.3665-2.4334-44.8491-5.4752-45.2237-5.5265l-6.3131-.8565.8587,6.3109c.0526.3751,3.0952,22.8555,5.5289,45.222l-38.1241,38.1236,38.1241,38.1228c-2.4337,22.3657-5.4763,44.8455-5.5289,45.2206l-.7974,5.8904,5.9276-.4031c.391-.0274,24.844-1.6815,48.1853-2.9219l35.4845,35.4843,35.4834-35.484c23.3391,1.2404,47.791,2.8942,48.182,2.9216l5.9276.4031-.7974-5.8904c-.0526-.3751-3.093-22.8561-5.5256-45.222Zm24.4168-38.1214l-25.6972,25.6972c-.2377-2.4701-.46-4.8874-.6594-7.2113,1.3538-5.9558,2.1336-12.1263,2.1336-18.486s-.7798-12.5307-2.1336-18.4868c.1993-2.3236.4217-4.7411.6594-7.211l25.6972,25.6977Zm-46.8293,0c0,33.5569-27.3029,60.8553-60.8575,60.8553s-60.8575-27.2985-60.8575-60.8553,27.3029-60.8575,60.8575-60.8575,60.8575,27.3007,60.8575,60.8575Zm17.498-78.3621c-.908,6.9462-2.4162,18.7855-3.8641,31.4613l-27.592-27.5939c12.6745-1.4479,24.5121-2.9575,31.4561-3.8674Zm-78.3555-29.3291l25.6972,25.698c-2.4687.2379-4.8838.4606-7.2069.6594-5.9572-1.3546-12.129-2.1344-18.4903-2.1344s-12.5343.7801-18.4914,2.1347c-2.322-.1991-4.7381-.4214-7.2069-.6594l25.6983-25.6983Zm-78.3599,29.3291c6.9451.9102,18.7839,2.4197,31.4594,3.8677l-27.592,27.592c-1.4479-12.6753-2.9572-24.5138-3.8674-31.4597Zm-29.3313,78.3621l25.6994-25.6997c.2388,2.4712.4622,4.8896.6604,7.2145-1.3527,5.9555-2.1325,12.1257-2.1325,18.4851s.7798,12.5291,2.1325,18.4843c-.1982,2.325-.4217,4.7433-.6604,7.2148l-25.6994-25.6991Zm29.2744,78.7696c.9036-6.8843,2.4457-18.9405,3.9233-31.869l29.8045,29.8036c-13.6065.7686-26.4967,1.5917-33.7277,2.0654Zm78.4169,28.9195l-22.4311-22.43c9.0666-.4154,17.1355-.6955,22.4311-.6955s13.3645.2798,22.4289.6955l-22.4289,22.43Zm44.6881-30.9849l29.8034-29.8039c1.4764,12.9288,3.0175,24.985,3.9211,31.8693-7.2288-.4737-20.1179-1.2968-33.7244-2.0654Z"/>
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

export default StrengthBuffIcon; 