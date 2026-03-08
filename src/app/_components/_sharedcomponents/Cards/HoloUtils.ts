import { keyframes } from '@mui/material';

export const holoAnimation = keyframes`
    0% {
        background-position: calc(var(--d)/sin(var(--angle))) 0;
    }
`;

export const cardHoloStyle = {
    '--d': '400px',
    '--angle': '45deg',
    zIndex: 1,
    '&::before': {
        content: '""',
        position: 'absolute',
        width: '100%',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'repeating-linear-gradient(var(--angle), #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080 var(--d))',
        backgroundSize: 'calc(var(--d)/sin(var(--angle))) 100%',
        animation: `${holoAnimation} 10s linear infinite reverse`,
        mixBlendMode: 'exclusion',
        opacity: 0.2,
        zIndex: 1,
        borderRadius: '0.5rem',
    },
};


export enum Rarity {
    Common = 'common',
    Uncommon = 'uncommon',
    Rare = 'rare',
    SuperRare = 'super_rare',
    Legendary = 'legendary',
    Enchanted = 'enchanted',
    D100 = 'd100',
    D23 = 'd23',
    Epic = 'epic',
    Iconic = 'iconic',
    Special = 'special',
    SpecialCruise = 'special_cruise',
    SpecialDark = 'special_dark',
    SpecialSands = 'special_sands',
    SpecialStars = 'special_stars',
    SpecialGlitter = 'special_glitter',
    SpecialLocation = 'special_location',
    SpecialChallenge = 'special_challenge',
    SpecialTentacles = 'special_tentacles',
    SpecialBorderBook = 'special_border_book',
    SpecialChallengeBook = 'special_challenge_book',
    SpecialChallengeEnchanted = 'special_challenge_enchanted',
}


export const isHolo = (rarity: Rarity) => {
    return rarity === Rarity.Enchanted ||
     rarity === Rarity.Iconic ||
     rarity === Rarity.SpecialChallengeEnchanted
}