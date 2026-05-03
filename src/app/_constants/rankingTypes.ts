export enum RankTier {
    InkInitiate = 'Ink Initiate',
    GlimmerCaller = 'Glimmer Caller',
    LoreSeeker = 'Lore Seeker',
    IlluminaryAdept = 'Illuminary Adept',
    MasterIllumineer = 'Master Illumineer',
}

export interface IRankingSummary {
    rating: number;
    tier?: RankTier;
    subTier?: number | null;
    points?: number;
    isMasterIllumineer?: boolean;
}

export interface IGlicko2Rating {
    rating: number;
    rd: number;
    vol: number;
}

export interface IRankingUpdateSnapshot {
    mmrBefore: IGlicko2Rating;
    mmrAfter: IGlicko2Rating;
    pointsBefore?: number;
    pointsAfter?: number;
    tierBefore?: { tier: RankTier; subTier: number | null };
    tierAfter?: { tier: RankTier; subTier: number | null };
    streakBefore?: number;
    streakAfter?: number;
}

/** Tier visual configuration for the frontend */
export interface ITierVisual {
    tier: RankTier;
    subTier: number | null;
    color: string;
    label: string;
}

/** Colors for each tier */
export const TIER_COLORS: Record<RankTier, string> = {
    [RankTier.InkInitiate]: '#8B8B8B',        // Gray
    [RankTier.GlimmerCaller]: '#4CAF50',      // Green
    [RankTier.LoreSeeker]: '#2196F3',         // Blue
    [RankTier.IlluminaryAdept]: '#9C27B0',    // Purple
    [RankTier.MasterIllumineer]: '#FFD700',   // Gold
};

/** Tier progression thresholds (mirrors backend) */
export const TIER_THRESHOLDS: { tier: RankTier; subTier: number | null; pointsThreshold: number }[] = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0 },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30 },
    { tier: RankTier.InkInitiate, subTier: 3, pointsThreshold: 60 },
    { tier: RankTier.InkInitiate, subTier: 4, pointsThreshold: 110 },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160 },
    { tier: RankTier.GlimmerCaller, subTier: 2, pointsThreshold: 210 },
    { tier: RankTier.GlimmerCaller, subTier: 3, pointsThreshold: 260 },
    { tier: RankTier.GlimmerCaller, subTier: 4, pointsThreshold: 320 },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385 },
    { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 455 },
    { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 530 },
    { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 650 },
    { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 770 },
    { tier: RankTier.IlluminaryAdept, subTier: 2, pointsThreshold: 920 },
    { tier: RankTier.IlluminaryAdept, subTier: 3, pointsThreshold: 1070 },
    { tier: RankTier.IlluminaryAdept, subTier: 4, pointsThreshold: 1300 },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550 },
];

/**
 * Helper: get the next tier threshold for progress bar calculation.
 * Returns the points needed for the next tier, or null if at Master.
 */
export function getNextTierThreshold(currentPoints: number): number | null {
    for (const t of TIER_THRESHOLDS) {
        if (t.pointsThreshold > currentPoints) {
            return t.pointsThreshold;
        }
    }
    return null;
}

/**
 * Helper: get tier label like "Ink Initiate - 1" or "Master Illumineer"
 */
export function getTierLabel(tier: RankTier, subTier: number | null): string {
    if (subTier == null) {
        return tier;
    }
    return `${tier} - ${subTier}`;
}

/**
 * Sub-tier as Roman numeral for badge display
 */
export function subTierToRoman(subTier: number | null): string {
    if (subTier == null) return '';
    const romanNumerals: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
    return romanNumerals[subTier] ?? String(subTier);
}
