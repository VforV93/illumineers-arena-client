import { HoloMaskCardImageURL } from '@/app/_utils/s3Utils';
import { keyframes } from '@mui/material';
import { CardStyle, Rarity } from './CardTypes';
export { Rarity } from './CardTypes';


// ─── Existing keyframes (unchanged) ──────────────────────────────────────────

const holoAnimation = keyframes`
    0% {
        background-position: 0% 0%, 20% 20%, 50% 50%, 0% 50%, 0% 0%, 50% 50%;
    }
    100% {
        background-position: 220% 0%, 180% 20%, 50% 50%, 340% 50%, 220% 0%, 330% 50%;
    }
`;

const holoGlareAnimation = keyframes`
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
const holoIconicGlareAnimation = keyframes`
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


// ─── New effect keyframes ─────────────────────────────────────────────────────
// Each controls 4 background-position values matching the 4-layer ::before
// structure used by new effects: [pattern, gradient-bar, silver-shine, repeating-gradient]

// Continuous bottom-to-top scroll — 10 s, seamless loop (travels exactly one full tile: 200% → 0%)
// const holoLavaAnimation = keyframes`
//     0%   { background-position: 50% 200%, 50% 200%, center, 0% 50%;   animation-timing-function: linear; }
//     100% { background-position: 50% 0%,   50% 0%,   center, 100% 50%; }
// `;

// 4-layer: lava up — 10 s, seamless loop (travels exactly one full tile: 200% → 0%)
// Layer order: lava.png | lava-gradient.png | silver-shine.png | repeating-gradient
const holoLavaMixAnimation = keyframes`
    0%   { background-position: 50% 200%, 50% 200%, center, 0% 50%;   animation-timing-function: linear; }
    100% { background-position: 50% 0%,   50% 0%,   center, 100% 50%; }
`;

// Very slow continuous bottom-to-top scroll — 14 s, seamless loop (travels exactly one full tile: 200% → 0%)
// const holoMagmaAnimation = keyframes`
//     0%   { background-position: 50% 200%, 50% 200%, center, 0% 50%;   animation-timing-function: linear; }
//     100% { background-position: 50% 0%,   50% 0%,   center, 100% 50%; }
// `;

// Fast scatter — 2 s
const holoGlitterAnimation = keyframes`
    0%   { background-position: 20% 30%, 80% 70%, center, 0% 50%;   }
    20%  { background-position: 80% 10%, 20% 90%, center, 20% 50%;  }
    40%  { background-position: 40% 80%, 60% 20%, center, 40% 50%;  }
    60%  { background-position: 90% 50%, 10% 50%, center, 60% 50%;  }
    80%  { background-position: 30% 20%, 70% 80%, center, 80% 50%;  }
    100% { background-position: 20% 30%, 80% 70%, center, 100% 50%; }
`;

// Diagonal sweep — 8 s
const holoSatinAnimation = keyframes`
    0%   { background-position: 0% 0%,     0% 0%,     center, 0% 50%;   }
    50%  { background-position: 100% 100%, 100% 100%, center, 50% 50%;  }
    100% { background-position: 0% 0%,     0% 0%,     center, 100% 50%; }
`;

// Horizontal undulation — 9 s, seamless loop (travels exactly one full tile: 200% → 0%)
const holoSeaWaveAnimation = keyframes`
    0%   { background-position: 50% 200%, 50% 200%, center, 0% 50%;   animation-timing-function: linear; }
    100% { background-position: 50% 0%,   50% 0%,   center, 100% 50%; }
`;

// Texture pinned at center, gradient sweeps left-to-right — 6 s, seamless loop (travels exactly one full tile: 0% → 200%)
const holoTempestAnimation = keyframes`
    0%   { background-position: center, 0% 50%,   center, 0% 50%;   animation-timing-function: linear; }
    100% { background-position: center, 200% 50%, center, 200% 50%; }
`;

// Combined iconic — drives 5 layers: classic vertwavec + satin + rainbow, plus lore pinned + vertwavec scroll
// Layer order: [vertwavec(classic), satin, rainbow-gradient, lore.jpg, vertwavec(scroll)]
const holoCombinedLoreAnimation = keyframes`
    0%   { background-position: 0% 0%,   50% 50%, 0% 50%,   center, 0% 50%;   animation-timing-function: linear; }
    100% { background-position: 220% 0%, 50% 50%, 340% 50%, center, 200% 50%; }
`;


// ─── Effect config system ─────────────────────────────────────────────────────

const T = (name: string) => `url('/lorcana/holo/${name}')`;

// Standard 4-layer ::before for new effects: [pattern, gradient-bar, silver-shine, repeating-gradient]
const newBeforeBg = (pattern: string, gradient: string) => `
  ${T(pattern)},
  ${T(gradient)},
  ${T('silver-shine.png')},
  repeating-linear-gradient(
    var(--angle),
    rgba(246, 0, 87, 0.32),
    rgba(255, 154, 0, 0.32),
    rgba(255, 240, 0, 0.30),
    rgba(0, 200, 120, 0.32),
    rgba(0, 180, 255, 0.30),
    rgba(140, 84, 255, 0.32),
    rgba(246, 0, 87, 0.32) var(--d)
  )
`;

const NEW_BEFORE_SIZE = '200% 200%, 200% 100%, cover, 340% 220%';
const NEW_BEFORE_REPEAT = 'repeat, repeat, no-repeat, repeat';

const radialGlare = (r: string, g: string, b: string, aInner: number, aMid: number) => `
  radial-gradient(
    farthest-corner circle at 35% 60%,
    rgba(${r}, ${g}, ${b}, ${aInner}) 8%,
    rgba(${r}, ${g}, ${b}, ${aMid}) 18%,
    rgba(0, 0, 0, 0.55) 90%
  )
`;

interface HoloEffectConfig {
  // ::before
  beforeBg: string;
  beforeSize: string;
  beforeRepeat: string;
  /** Per-layer CSS background-blend-mode, comma-separated. Controls how bg layers blend with each other. */
  beforeBgBlend?: string;
  beforeAnimation: ReturnType<typeof keyframes>;
  beforeDuration: string;
  beforeBlend: string;
  beforeOpacity: number;
  beforeFilter: string;
  angle?: string;
  d?: string;
  // ::after
  afterBg: string;
  afterSize: string;
  afterRepeat: string;
  afterBlend: string;
  afterOpacity: number;
  afterAnimation: ReturnType<typeof keyframes>;
  afterDuration: string;
}

const HOLO_EFFECT_CONFIGS: Record<string, HoloEffectConfig> = {

  // Mirrors current enchanted style exactly
  silver: {
    beforeBg: `
          url('/lorcana/holo/vertwavec.jpg'),
          url('/lorcana/holo/lore.jpg'),
          url('/lorcana/holo/satin.jpg'),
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
    beforeSize: '220% 120%, 180% 120%, 80% 80%, 340% 220%, 220% 220%, 280% 280%',
    beforeRepeat: 'repeat, no-repeat, repeat, repeat, no-repeat, repeat',
    beforeAnimation: holoAnimation,
    beforeDuration: '6s',
    beforeBlend: 'darken',
    beforeOpacity: 0.34,
    beforeFilter: 'brightness(0.9) contrast(1.8) saturate(1.35)',
    afterBg: `
          radial-gradient(
            farthest-corner circle at 35% 60%,
            rgba(255, 255, 255, 0.85) 8%,
            rgba(255, 255, 255, 0.45) 18%,
            rgba(0, 0, 0, 0.55) 90%
          )
        `,
    afterSize: '100% 100%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.25,
    afterAnimation: holoGlareAnimation,
    afterDuration: '6s',
  },

  // Original iconic style (kept for reference / A-B testing)
  'lore-classic': {
    beforeBg: `
          url('/lorcana/holo/vertwavec.jpg'),
          url('/lorcana/holo/lore.jpg'),
          url('/lorcana/holo/satin.jpg'),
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
    beforeSize: '220% 120%, 180% 120%, 80% 80%, 340% 220%, 220% 220%, 280% 280%',
    beforeRepeat: 'repeat, no-repeat, repeat, repeat, no-repeat, repeat',
    beforeAnimation: holoAnimation,
    beforeDuration: '6s',
    beforeBlend: 'darken',
    beforeOpacity: 0.34,
    beforeFilter: 'brightness(0.9) contrast(1.8) saturate(1.35)',
    afterBg: `
          url('/lorcana/holo/lore.jpg'),
          radial-gradient(
            farthest-corner circle at 35% 60%,
            rgba(255, 255, 255, 0.85) 8%,
            rgba(255, 255, 255, 0.45) 18%,
            rgba(0, 0, 0, 0.55) 90%
          )
        `,
    afterSize: 'cover, 140% 140%',
    afterRepeat: 'no-repeat, no-repeat',
    afterBlend: 'soft-light',
    afterOpacity: 0.60,
    afterAnimation: holoIconicGlareAnimation,
    afterDuration: '6s',
  },

  // Iconic — classic rainbow shimmer + Lorcana lore-shine scroll, both active at once.
  // ::before stacks 5 layers: classic vertwavec+satin+rainbow, plus lore.jpg pinned + vertwavec horizontal scroll.
  // ::after stacks lore.jpg soft-light overlay + wandering radial glare.
  lore: {
    beforeBg: `
          url('/lorcana/holo/vertwavec.jpg'),
          url('/lorcana/holo/satin.jpg'),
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
          url('/lorcana/holo/lore.jpg'),
          url('/lorcana/holo/vertwavec.jpg')
        `,
    beforeSize: '220% 120%, 80% 80%, 340% 220%, cover, 150% 150%',
    beforeRepeat: 'repeat, repeat, repeat, no-repeat, repeat',
    beforeBgBlend: 'normal, normal, normal, color-dodge, normal',
    beforeAnimation: holoCombinedLoreAnimation,
    beforeDuration: '8s',
    beforeBlend: 'hard-light',
    beforeOpacity: 0.55,
    beforeFilter: 'brightness(0.55) contrast(3.2) saturate(.4)',
    afterBg: `
          url('/lorcana/holo/lore.jpg'),
          radial-gradient(
            farthest-corner circle at 35% 60%,
            rgba(255, 255, 255, 0.85) 8%,
            rgba(255, 255, 255, 0.45) 18%,
            rgba(0, 0, 0, 0.55) 90%
          )
        `,
    afterSize: 'cover, 140% 140%',
    afterRepeat: 'no-repeat, no-repeat',
    afterBlend: 'soft-light',
    afterOpacity: 0.95,
    afterAnimation: holoIconicGlareAnimation,
    afterDuration: '6s',
  },

  lava: {
    // lava.png is the texture mask: multiply blends it with lava-gradient beneath,
    // so dark crust blocks color and bright channels let the warm gradient through
    beforeBg: newBeforeBg('lava.png', 'lava-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeBgBlend: 'multiply, normal, overlay, normal',
    beforeAnimation: holoLavaMixAnimation,
    beforeDuration: '10s',
    beforeBlend: 'multiply',
    beforeOpacity: 0.35,
    beforeFilter: 'brightness(0.9) contrast(1.8) saturate(2.2)',
    // 3-zone glare: orange fire core, white sparkle highlight, cyan wave shimmer
    afterBg: `
          ${radialGlare('255', '120', '0', 0.80, 0.40)},
          radial-gradient(ellipse 50% 50% at 72% 28%, rgba(255, 255, 180, 0.55) 0%, rgba(255, 255, 255, 0) 65%),
          radial-gradient(ellipse 70% 40% at 28% 72%, rgba(0, 200, 255, 0.35) 0%, rgba(0, 0, 0, 0) 65%)
        `,
    afterSize: '140% 140%, 120% 120%, 150% 150%',
    afterRepeat: 'no-repeat, no-repeat, no-repeat',
    afterBlend: 'screen',
    afterOpacity: 0.35,
    afterAnimation: holoGlareAnimation,
    afterDuration: '10s',
  },

  magma: {
    beforeBg: newBeforeBg('lava.png', 'lava-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeBgBlend: 'multiply, normal, overlay, normal',
    beforeAnimation: holoLavaMixAnimation,
    beforeDuration: '10s',
    beforeBlend: 'color-dodge',
    beforeOpacity: 0.7,
    beforeFilter: 'brightness(0.9) contrast(1.8) saturate(2.2)',
    afterBg: `
          ${radialGlare('255', '120', '0', 0.80, 0.40)},
          radial-gradient(ellipse 50% 50% at 72% 28%, rgba(255, 255, 180, 0.55) 0%, rgba(255, 255, 255, 0) 65%),
          radial-gradient(ellipse 70% 40% at 28% 72%, rgba(0, 200, 255, 0.35) 0%, rgba(0, 0, 0, 0) 65%)
        `,
    afterSize: '140% 140%, 120% 120%, 150% 150%',
    afterRepeat: 'no-repeat, no-repeat, no-repeat',
    afterBlend: 'screen',
    afterOpacity: 0.35,
    afterAnimation: holoGlareAnimation,
    afterDuration: '10s',
  },

  glitter: {
    beforeBg: newBeforeBg('glitter-pattern.png', 'glitter-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoGlitterAnimation,
    beforeDuration: '2s',
    beforeBlend: 'screen',
    beforeOpacity: 0.55,
    beforeFilter: 'brightness(1.2) contrast(1.5) saturate(2.0)',
    afterBg: radialGlare('255', '255', '255', 0.90, 0.60),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.40,
    afterAnimation: holoGlareAnimation,
    afterDuration: '2s',
  },

  satin: {
    beforeBg: newBeforeBg('satin-noise.png', 'satin-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoSatinAnimation,
    beforeDuration: '8s',
    beforeBlend: 'overlay',
    beforeOpacity: 0.38,
    beforeFilter: 'brightness(1.05) contrast(1.4) saturate(0.9)',
    angle: '45deg',
    afterBg: radialGlare('255', '255', '255', 0.70, 0.30),
    afterSize: '200% 200%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.20,
    afterAnimation: holoGlareAnimation,
    afterDuration: '8s',
  },

  seawave: {
    beforeBg: newBeforeBg('seawave.png', 'seawave-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeBgBlend: 'multiply, normal, overlay, normal',
    beforeAnimation: holoSeaWaveAnimation,
    beforeDuration: '16s',
    beforeBlend: 'screen',
    beforeOpacity: 0.45,
    beforeFilter: 'brightness(0.95) contrast(1.7) saturate(1.8)',
    afterBg: radialGlare('0', '220', '255', 0.75, 0.40),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.22,
    afterAnimation: holoGlareAnimation,
    afterDuration: '9s',
  },

  verticalwave: {
    beforeBg: newBeforeBg('seawave.png', 'seawave-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeBgBlend: 'multiply, normal, overlay, normal',
    beforeAnimation: holoSeaWaveAnimation,
    beforeDuration: '14s',
    beforeBlend: 'hard-light',
    beforeOpacity: 0.45,
    beforeFilter: 'brightness(0.95) contrast(1.7) saturate(1.8)',
    angle: '90deg',
    afterBg: radialGlare('0', '220', '255', 0.75, 0.40),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.22,
    afterAnimation: holoGlareAnimation,
    afterDuration: '8s',
  },

  calendarwave: {
    beforeBg: newBeforeBg('seawave.png', 'seawave-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoAnimation,
    beforeDuration: '7s',
    beforeBlend: 'darken',
    beforeOpacity: 0.38,
    beforeFilter: 'brightness(1.0) contrast(1.8) saturate(1.4)',
    afterBg: radialGlare('255', '180', '120', 0.75, 0.40),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.22,
    afterAnimation: holoGlareAnimation,
    afterDuration: '7s',
  },

  rainbowpillars: {
    beforeBg: newBeforeBg('vertwavec.jpg', 'seawave-gradient.png'),
    beforeSize: '200% 200%, 200% 100%, cover, 180px 220%',
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoAnimation,
    beforeDuration: '5s',
    beforeBlend: 'screen',
    beforeOpacity: 0.42,
    beforeFilter: 'brightness(1.0) contrast(1.6) saturate(2.2)',
    angle: '0deg',
    d: '180px',
    afterBg: radialGlare('255', '255', '255', 0.90, 0.50),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.30,
    afterAnimation: holoGlareAnimation,
    afterDuration: '5s',
  },

  tempest: {
    beforeBg: newBeforeBg('tempest.png', 'tempest-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeBgBlend: 'multiply, normal, overlay, normal',
    beforeAnimation: holoTempestAnimation,
    beforeDuration: '6s',
    beforeBlend: 'overlay',
    beforeOpacity: 0.7,
    beforeFilter: 'brightness(1.1) contrast(2.0) saturate(1.7)',
    afterBg: radialGlare('160', '80', '255', 0.80, 0.50),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'screen',
    afterOpacity: 0.35,
    afterAnimation: holoGlareAnimation,
    afterDuration: '3s',
  },

  freeform1: {
    beforeBg: newBeforeBg('satin-noise.png', 'glitter-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoAnimation,
    beforeDuration: '4s',
    beforeBlend: 'screen',
    beforeOpacity: 0.45,
    beforeFilter: 'brightness(1.15) contrast(1.8) saturate(2.0)',
    angle: '55deg',
    afterBg: radialGlare('255', '0', '200', 0.80, 0.45),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.30,
    afterAnimation: holoGlareAnimation,
    afterDuration: '4s',
  },

  freeform2: {
    beforeBg: newBeforeBg('satin-noise.png', 'glitter-gradient.png'),
    beforeSize: NEW_BEFORE_SIZE,
    beforeRepeat: NEW_BEFORE_REPEAT,
    beforeAnimation: holoAnimation,
    beforeDuration: '5s',
    beforeBlend: 'screen',
    beforeOpacity: 0.45,
    beforeFilter: 'brightness(1.15) contrast(1.8) saturate(2.0)',
    angle: '135deg',
    afterBg: radialGlare('0', '200', '255', 0.80, 0.45),
    afterSize: '140% 140%',
    afterRepeat: 'no-repeat',
    afterBlend: 'overlay',
    afterOpacity: 0.30,
    afterAnimation: holoGlareAnimation,
    afterDuration: '5s',
  },
};

// Shared .foil-top-shine style — identical across all effects
const foilTopShine = (maskUrl: string) => ({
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
  WebkitMaskImage: `url(${maskUrl})`,
  WebkitMaskSize: 'cover',
  WebkitMaskRepeat: 'no-repeat',
  maskImage: `url(${maskUrl})`,
  maskSize: 'cover',
  maskRepeat: 'no-repeat',
  animation: `${holoAnimation} 9s linear infinite`,
  zIndex: 3,
});


export const cardHoloStyle = (
  id: string,
  effect: Rarity,
  variantEffect?: string,
  cardStyle: CardStyle = CardStyle.Plain,
) => {

  const maskUrl = HoloMaskCardImageURL(id, effect, cardStyle, variantEffect);
  const effectConfig = variantEffect ? HOLO_EFFECT_CONFIGS[variantEffect] : undefined;

  if (effectConfig) {
    return {
      '--d': effectConfig.d ?? '360px',
      '--angle': effectConfig.angle ?? '120deg',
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
        backgroundImage: effectConfig.beforeBg,
        backgroundSize: effectConfig.beforeSize,
        backgroundRepeat: effectConfig.beforeRepeat,
        backgroundPosition: '50% 0%, 50% 0%, center, 0% 50%',
        ...(effectConfig.beforeBgBlend ? { backgroundBlendMode: effectConfig.beforeBgBlend } : {}),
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
        animation: `${effectConfig.beforeAnimation} ${effectConfig.beforeDuration} linear infinite`,
        mixBlendMode: effectConfig.beforeBlend,
        opacity: effectConfig.beforeOpacity,
        filter: effectConfig.beforeFilter,
        zIndex: 1,
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: '0.5rem',
        pointerEvents: 'none',
        backgroundImage: effectConfig.afterBg,
        backgroundSize: effectConfig.afterSize,
        backgroundRepeat: effectConfig.afterRepeat,
        backgroundPosition: '35% 60%',
        mixBlendMode: effectConfig.afterBlend,
        opacity: effectConfig.afterOpacity,
        animation: `${effectConfig.afterAnimation} ${effectConfig.afterDuration} linear infinite`,
        zIndex: 2,
      },
      '& .foil-top-shine': foilTopShine(maskUrl),
    };
  }

  // Fallback — existing isIconic branch, unchanged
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
  };
};



export const isHolo = (rarity: Rarity, holoEffect: string | undefined) => {
  if (holoEffect) {
    return rarity === Rarity.Enchanted ||
      rarity === Rarity.Iconic ||
      rarity === Rarity.SpecialChallengeEnchanted ||
      rarity === Rarity.SpecialChallenge
  } else {
    return false;
  }
}
