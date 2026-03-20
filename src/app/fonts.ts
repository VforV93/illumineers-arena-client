import localFont from 'next/font/local'

export const numberFont = localFont({
    src: './fonts/BystanderSans-Light.ttf',
    display: 'swap',
    preload: false,
})

export const lorcanaNumberFont = localFont({
    src: './fonts/LorcanaNumber-Regular.ttf',
    display: 'swap',
    preload: false,
})

export const barlow = localFont({
    src: [
        {
            path: './fonts/Barlow-Regular.ttf',
            weight: '400',
            style: 'normal',
        },
        {
            path: './fonts/Barlow-SemiBold.ttf',
            weight: '600',
            style: 'normal',
        },
        {
            path: './fonts/Barlow-ExtraBold.ttf',
            weight: '800',
            style: 'normal',
        },
    ],
    variable: '--font-barlow',
    display: 'swap',
    preload: false,
})

export const lorcanaGlyphsFont = localFont({
    src: './fonts/DYHTXW-LorcanaCardGlyphsRegular.ttf',
    variable: '--font-lorcana-glyphs',
    display: 'block',
    preload: false,
})