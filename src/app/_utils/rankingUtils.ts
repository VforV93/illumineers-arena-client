import type { ITierDefinition } from '@/app/_constants/rankingTypes';
import { SetCodeMap } from '@/app/_constants/constants';

/**
 * Computes the progress percentage (0–100) within the current sub-tier band.
 * Returns 100 when the player has reached or exceeded the final threshold.
 */
export function computeProgress(
    currentPoints: number,
    tierProgression: ITierDefinition[]
): number {
    let nextThreshold: number | null = null;
    for (const t of tierProgression) {
        if (t.pointsThreshold > currentPoints) {
            nextThreshold = t.pointsThreshold;
            break;
        }
    }
    if (nextThreshold === null) return 100;

    let currentThreshold = 0;
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (tierProgression[i].pointsThreshold <= currentPoints) {
            currentThreshold = tierProgression[i].pointsThreshold;
            break;
        }
    }

    const span = nextThreshold - currentThreshold;
    if (span <= 0) return 100;
    return Math.min(100, ((currentPoints - currentThreshold) / span) * 100);
}

/**
 * Returns the lower and upper point bounds of the sub-tier band
 * that contains `currentPoints`.
 *
 * - `lowerBound`: the points threshold at which the current sub-tier starts (0 if none)
 * - `upperBound`: the points threshold at which the next sub-tier starts, or null if at cap
 */
export function computeTierBounds(
    currentPoints: number,
    tierProgression: ITierDefinition[]
): { lowerBound: number; upperBound: number | null } {
    let upperBound: number | null = null;
    for (const t of tierProgression) {
        if (t.pointsThreshold > currentPoints) {
            upperBound = t.pointsThreshold;
            break;
        }
    }

    let lowerBound = 0;
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (tierProgression[i].pointsThreshold <= currentPoints) {
            lowerBound = tierProgression[i].pointsThreshold;
            break;
        }
    }

    return { lowerBound, upperBound };
}

/**
 * Resolves a set identifier (e.g. "WIL" or "set12") to its human-readable name.
 * Returns the raw id if no match is found.
 */
export function resolveSetName(setId: string | undefined | null): string | null {
    if (!setId) return null;
    const byKey = SetCodeMap[setId];
    if (byKey) return byKey.name;
    const numericPart = setId.replace(/^set/i, '');
    const byNumber = Object.values(SetCodeMap).find((s) => s.number === numericPart);
    return byNumber?.name ?? setId;
}
