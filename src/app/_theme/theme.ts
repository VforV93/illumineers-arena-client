/**
 * MUI theme used by the Gameboard only. This theme is applied via ThemeContextProvider
 * when the route is /GameBoard. The rest of the app uses shadcn/Tailwind.
 */
import { Height } from '@mui/icons-material';
import { Theme, createTheme } from '@mui/material/styles';

export const theme: Theme = createTheme({
    palette: {
        background: {
            default: '#000000',
        },
        divider: '#353739', // Added this line to set the divider color
    },
    breakpoints: {
        values: {
            xs: 0,
            sm: 600,
            iphoneSE: 667,
            iphone12: 844,
            md: 900,
            iphone14max: 932,
            ipadMini: 1024,
            ipadAir: 1180,
            lg: 1200,
            ipadPro: 1366,
            desktopHD: 1600,
            xl: 1920,
            xxl: 2560,
            xxxl: 3840             
        },
    },
    typography: {
        fontFamily: 'var(--font-barlow), Arial, sans-serif',
        allVariants: {
            color: 'white',
            WebkitFontSmoothing: 'auto',
        },
        h1: {
            fontSize: '1.75rem',
            fontWeight: 800,
            textTransform: 'uppercase',
        },
        h2: {
            fontSize: '1.5rem',
            fontWeight: 700,
            marginBottom: '1.25rem',
        },
        h3: {
            fontSize: '1.15rem',
            fontWeight: 600,
            marginBottom: '0rem',
        },
        h4: {
            fontSize: '1rem',
            fontWeight: 400,
            marginBottom: '0.9rem',
        },
        body1: {
            fontSize: '1rem',
            fontWeight: 400,
            lineHeight: '130%',
            marginBottom: '1rem',
            '&:last-child': {
                marginBottom: '0',
            },
        },
        bodyBold: {
            fontSize: '1rem',
            fontWeight: 600,
            lineHeight: '130%',
            marginBottom: '1rem',
            color: 'white',
            fontFamily: 'var(--font-barlow), Arial, sans-serif',
        },
        body2: {
            fontSize: '0.75rem',
            fontWeight: 400,
        },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: (theme) => ({
                ':root': {
                    '--selection-green': '#72F979',
                    '--selection-red': '#FF0D0D',
                    '--selection-yellow': '#FFFE50',
                    '--selection-blue': '#66E5FF',
                    '--selection-grey': '#9DB4A0',
                    '--initiative-blue': '#008aff', // '#00BAFF',
                    '--initiative-blue-faded': '#008aff99',
                    '--initiative-red': '#ff2945',
                    '--initiative-red-faded': '#ff294599',
                    /* Base font per media query: 1rem = questo valore. Usare rem per testo e icone. */
                    '--font-size-xs': '12px',
                    '--font-size-sm': '14px',
                    '--font-size-md': '16px',
                    '--font-size-lg': '17px',
                    '--font-size-xl': '18px',
                    '--font-size-xxl': '20px',
                    /* Base root su smartphone: deve essere ≥16px o Tailwind/shadcn (rem) restano illeggibili */
                    '--font-size-game-mobile': '16px',
                },
                /* Font di partenza per ogni breakpoint: tutto in rem scala con html */
                html: {
                    fontSize: 'var(--font-size-md)', // default
                    [theme.breakpoints.down('sm')]: {
                        fontSize: 'var(--font-size-game-mobile)',
                    },
                    [theme.breakpoints.between('sm', 'md')]: {
                        fontSize: 'var(--font-size-md)',
                    },
                    [theme.breakpoints.between('md', 'lg')]: {
                        fontSize: 'var(--font-size-md)',
                    },
                    [theme.breakpoints.between('lg', 'xl')]: {
                        fontSize: 'var(--font-size-lg)',
                    },
                    [theme.breakpoints.between('xl', 'xxl')]: {
                        fontSize: 'var(--font-size-xl)',
                    },
                    [theme.breakpoints.up('xxl')]: {
                        fontSize: 'var(--font-size-xxl)',
                    },
                },
                // Hit effect keyframes
                '@keyframes hit-flash': {
                    '0%': { 
                        transform: 'translateY(0) rotate(0)', 
                        filter: 'none', 
                        boxShadow: '0 8px 30px rgba(0,0,0,.6)' 
                    },
                    '30%': { 
                        transform: 'translateY(-6px) rotate(2deg)', 
                        filter: 'brightness(1.15) saturate(1.1)', 
                        boxShadow: '0 18px 40px rgb(248, 248, 248)' 
                    },
                    '100%': { 
                        transform: 'translateY(0) rotate(0)', 
                        filter: 'none', 
                        boxShadow: '0 8px 30px rgba(0,0,0,.6)' 
                    },
                },
                '@keyframes flashFade': { 
                    from: { opacity: 1 }, 
                    to: { opacity: 0 } 
                },
                '@keyframes shake': {
                    '10%': { transform: 'translateX(-6px)' },
                    '30%': { transform: 'translateX(5px)' },
                    '50%': { transform: 'translateX(-3px)' },
                    '70%': { transform: 'translateX(2px)' },
                    '100%': { transform: 'translateX(0)' },
                },
                '@keyframes fadeOut': {
                    '0%': { opacity: 1, transform: 'scale(1) rotate(0deg)' },
                    '50%': { opacity: 0.5, transform: 'scale(0.8) rotate(5deg)' },
                    '100%': { opacity: 0, transform: 'scale(0.3) rotate(10deg)' },
                },
                body: {
                    //backgroundSize: 'cover',
                    backgroundColor: '#272e64',
                    //backgroundPosition: 'center',
                    //backgroundImage: 'url(/lorcana/default-background.webp)',
                    //width: '100vw',
                    //height: '100vh',
                    margin: '0',
                },
                b: {
                    fontWeight: 600,
                },
                '::-webkit-scrollbar': {
                    width: '2px',
                    height: '2px',
                },
                '::-webkit-scrollbar-thumb': {
                    backgroundColor: '#D3D3D3B3',
                    borderRadius: '2px',
                },
                '::-webkit-scrollbar-button': {
                    height: '10px',
                },
            }),
        },
        MuiContainer: {
            styleOverrides: {
                root: {
                    paddingLeft: '0px',
                    paddingRight: '0px',
                    // [baseTheme.breakpoints.up("lg")]: {
                    // 	maxWidth: "100%",
                    // },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '.8rem',
                    width: '100%',
                    overflow: 'auto',
                },
            },
            variants: [
                {
                    props: { variant: 'blue' },
                    style: {
                        backgroundColor: '#18325199',
                        padding: '1.5rem',
                        backdropFilter: 'blur(20px)',
                    },
                },
                {
                    props: { variant: 'black' },
                    style: {
                        backgroundColor: 'rgb(0, 0, 0, 0.60)',
                        padding: '1.5rem',
                        backdropFilter: 'blur(20px)',
                    },
                },
            ]
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: 0,
                    '&:last-child': {
                        paddingBottom: 0,
                    },
                },
            },
        },
        MuiTypography: {
            defaultProps: {
                variantMapping: {
                    bodyBold: 'p',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    backgroundColor: '#292929',
                    color: 'white',
                    fontWeight: '600',
                    fontSize: '1rem',
                    textTransform: 'none',
                    '&:hover': {
                        backgroundColor: '#404040',
                    },

                    '&:disabled': {
                        color: '#444'
                    },
                },
            },
        },
        MuiSelect: {
            defaultProps: {
                size: 'small',
            },
            styleOverrides: {
                select: {
                    backgroundColor: '#394452',
                    color: 'white',
                    '&:hover': {
                        backgroundColor: '#4C5C71',
                    },
                    '&:focus': {
                        borderRadius: '5px',
                    },
                },
                icon: {
                    color: 'white',
                },
            },
        },
        MuiTextField: {
            defaultProps: {
                size: 'small', // Set the default size to 'small' for TextField components
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: '5px',
                    backgroundColor: '#394452',
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent', 
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#7286A0',
                    },
                },
                input: {
                    color: 'white',
                    '&::placeholder': {
                        color: 'white',
                    },
                },
            },
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    backgroundColor: '#394452',
                    borderRadius: '5px',
                },
            },
        },
        MuiMenuItem: {
            styleOverrides: {
                root: {
                    color: 'white',
                    '&:hover': {
                        backgroundColor: '#4C5C71',
                    },
                    '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus': {
                        backgroundColor: '#4C5C71',
                    },
                    '&:first-of-type': {
                        borderTopLeftRadius: '5px',
                        borderTopRightRadius: '5px',
                    },
                    '&:last-of-type': {
                        borderBottomLeftRadius: '5px',
                        borderBottomRightRadius: '5px',
                    },
                },
            },
        },
        MuiAutocomplete: {
            styleOverrides: {
                input: {
                    textAlign: 'center',
                },
                listbox: {
                    backgroundColor: '#394452',
                },
                option: {
                    '&:hover': {
                        backgroundColor: '#4C5C71'
                    },
                },
            }
        },
        
    },
});
