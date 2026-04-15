import { HoloMaskCardImageURL } from '@/app/_utils/s3Utils';
import { keyframes } from '@mui/material';
import { CardStyle, Rarity } from './CardTypes';


export const holoAnimation = keyframes`
    0% {
        background-position: 0% 0%, 20% 20%, 50% 50%, 0% 50%, 0% 0%, 50% 50%;
    }
    100% {
        background-position: 220% 0%, 180% 20%, 50% 50%, 340% 50%, 220% 0%, 330% 50%;
    }
`;

export const holoGlareAnimation = keyframes`
    0% {
        background-position: 28% 62%;
    }
    25% {
        background-position: 62% 34%;
    }
    50% {
        background-position: 70% 40%;
    }
    75% {
        background-position: 40% 72%;
    }
    100% {
        background-position: 28% 62%;
    }
`;

// For iconic: keep the lore texture fixed (first layer), move only the radial-gradient (second layer)
export const holoIconicGlareAnimation = keyframes`
    0% {
        background-position: center, 28% 62%;
    }
    25% {
        background-position: center, 62% 34%;
    }
    50% {
        background-position: center, 70% 40%;
    }
    75% {
        background-position: center, 40% 72%;
    }
    100% {
        background-position: center, 28% 62%;
    }
`;


export const cardHoloStyle = (id: string, effect: 'iconic' | 'enchanted' = 'enchanted', variantEffect?: string) => {

    const maskUrl = HoloMaskCardImageURL(id, effect as Rarity, CardStyle.InPlay, variantEffect);
    const isIconic = effect === 'iconic';
    return {
    '--d': '360px',
    '--angle': '120deg',
    '--texture-vertwavec': 'url(/lorcana/holo/vertwavec.jpg)',
    '--texture-horizwavec': 'url(/lorcana/holo/lore.jpg)',
    '--tex-satin': 'url(/lorcana/holo/satin.jpg)',
    '--topmask': `url(${maskUrl})`,
    position: 'relative',
    overflow: 'hidden',
    isolation: 'isolate',
    zIndex: 1,
    '&::before': {
        content: '""',
        position: 'absolute',
        display: 'block',
        width: '100%',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: '0.5rem',
        pointerEvents: 'none',

        /* Foil layer (similar structure to foil-card/foil-inner approach). */
        backgroundImage: `
          var(--texture-vertwavec),
          var(--texture-horizwavec),
          var(--tex-satin),
          repeating-linear-gradient(
            var(--angle),
            rgba(246, 0, 87, 0.32),
            rgba(255, 154, 0, 0.32),
            rgba(255, 240, 0, 0.30),
            rgba(0, 200, 120, 0.32),
            rgba(0, 180, 255, 0.30),
            rgba(140, 84, 255, 0.32),
            rgba(246, 0, 87, 0.32) var(--d)
          ),
          radial-gradient(
            farthest-corner circle at var(--colorX, 50%) var(--colorY, 50%),
            rgba(255, 255, 255, 0.45) 5%,
            rgba(255, 255, 255, 0.10) 45%,
            rgba(0, 0, 0, 0.45) 110%
          ),
          linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.00) 0%,
            rgba(255, 255, 255, 0.40) 28%,
            rgba(255, 255, 255, 0.00) 58%
          )
        `,
        backgroundSize: '220% 120%, 180% 120%, 80% 80%, 340% 220%, 220% 220%, 280% 280%',
        backgroundRepeat: 'repeat, no-repeat, repeat, repeat, no-repeat, repeat',
        backgroundPosition: '0% 0%, 20% 20%, 50% 50%, 0% 50%, 0% 0%, 50% 50%',

        /* Usa la mask esistente come mask di luminanza. */
        WebkitMaskImage: `url(${maskUrl})`,
        WebkitMaskSize: 'cover',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        WebkitMaskSourceType: 'luminance',
        maskImage: `url(${maskUrl})`,
        maskSize: 'cover',
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
        maskMode: 'luminance',

        animation: `${holoAnimation} 6s linear infinite`,
        mixBlendMode: 'darken',
        opacity: 0.34,
        filter: 'brightness(0.9) contrast(1.8) saturate(1.35)',
        zIndex: 1,
    },
    '&::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: '0.5rem',
        pointerEvents: 'none',
        backgroundImage: isIconic
        ? `
          var(--texture-horizwavec),
          radial-gradient(
            farthest-corner circle at 35% 60%,
            rgba(255, 255, 255, 0.85) 8%,
            rgba(255, 255, 255, 0.45) 18%,
            rgba(0, 0, 0, 0.55) 90%
          )
        `
        : `
          radial-gradient(
            farthest-corner circle at 35% 60%,
            rgba(255, 255, 255, 0.85) 8%,
            rgba(255, 255, 255, 0.45) 18%,
            rgba(0, 0, 0, 0.55) 90%
          )
        `,
        backgroundSize: isIconic ? 'cover, 140% 140%' : '100% 100%',
        backgroundRepeat: isIconic ? 'no-repeat, no-repeat' : 'no-repeat',
        backgroundPosition: isIconic ? 'center, 28% 62%' : '28% 62%',
        mixBlendMode: isIconic ? 'soft-light' : 'overlay',
        opacity: isIconic ? 0.6 : 0.25,
        animation: isIconic
            ? `${holoIconicGlareAnimation} 6s linear infinite`
            : `${holoGlareAnimation} 6s linear infinite`,
        zIndex: 2,
    },
    '& .foil-top-shine': {
        position: 'absolute',
        inset: 0,
        borderRadius: '0.5rem',
        pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.45) 30%,
            rgba(255, 255, 255, 0) 60%
          ),
          repeating-linear-gradient(
            65deg,
            rgba(255, 255, 255, 0.1),
            rgba(255, 255, 255, 0.1) 8px,
            rgba(255, 255, 255, 0) 8px,
            rgba(255, 255, 255, 0) 18px
          )
        `,
        backgroundSize: '300% 300%, 160% 160%',
        backgroundPosition: '50% 50%, 50% 50%',
        backgroundRepeat: 'no-repeat, repeat',
        mixBlendMode: 'overlay',
        opacity: 0.28,
        transform: 'translateZ(0)',
        WebkitMaskImage: 'var(--topmask)',
        WebkitMaskSize: 'cover',
        WebkitMaskRepeat: 'no-repeat',
        maskImage: 'var(--topmask)',
        maskSize: 'cover',
        maskRepeat: 'no-repeat',
        animation: `${holoAnimation} 9s linear infinite`,
        zIndex: 3,
    },
}};



export const isHolo = (rarity: Rarity) => {
    return rarity === Rarity.Enchanted ||
     rarity === Rarity.Iconic ||
     rarity === Rarity.SpecialChallengeEnchanted
}