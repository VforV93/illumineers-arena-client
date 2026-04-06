import { useMediaQuery } from '@mui/material';
import { useScreenOrientation } from '@/app/_utils/useScreenOrientation';

/**
 * Returns the breakpoint-aware card width used in the hand zone and drag preview.
 * Single source of truth for the sizing tiers — update here to affect both.
 */
export const useHandCardWidth = (): number => {
    const { isPortrait } = useScreenOrientation();
    const isLargeXl   = useMediaQuery('(min-width: 1920px), (min-height: 1920px)');
    const isLargeXxl  = useMediaQuery('(min-width: 2560px), (min-height: 2560px)');
    const isLargeXxxl = useMediaQuery('(min-width: 3840px), (min-height: 3840px)');
    const base = isLargeXxxl ? 195 : isLargeXxl ? 175 : isLargeXl ? 140 : 120;
    return Math.round(base * (isPortrait ? 0.85 : 1));
};
