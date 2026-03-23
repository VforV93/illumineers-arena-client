import localFont from 'next/font/local';

/** Split from `fonts.ts` so root layout does not register this face on non-game routes. */
export const lorcanaNumberFont = localFont({
    src: './fonts/LorcanaNumber-Regular.ttf',
    display: 'swap',
    preload: false,
});
