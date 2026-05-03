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
    winStreak?: number;
    isMasterIllumineer?: boolean;
}

export interface IStreakBonus {
    consecutiveWins: number;
    bonusPoints: number;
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
    [RankTier.InkInitiate]: '#BD6CA9',        // Mauve
    [RankTier.GlimmerCaller]: '#B0641E',      // Bronze
    [RankTier.LoreSeeker]: '#A0A0AF',         // Silver
    [RankTier.IlluminaryAdept]: '#FFC81E',    // Gold
    [RankTier.MasterIllumineer]: '#4C99F6',   // Platinum
};

/** Tier progression thresholds (mirrors backend RankingTypes.ts) */
export const TIER_THRESHOLDS: {
    tier: RankTier;
    subTier: number | null;
    pointsThreshold: number;
    winPoints: number;
    lossPoints: number;
    canDeRank: boolean;
    hasStreakBonus: boolean;
}[] = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 3, pointsThreshold: 60, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 4, pointsThreshold: 110, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 2, pointsThreshold: 210, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 3, pointsThreshold: 260, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 4, pointsThreshold: 320, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 455, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 530, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 650, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 770, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 2, pointsThreshold: 920, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 3, pointsThreshold: 1070, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 4, pointsThreshold: 1300, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0, lossPoints: 0, canDeRank: false, hasStreakBonus: false },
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

/** Win streak bonus table (mirrors backend RankingTypes.ts) */
export const STREAK_BONUSES: readonly IStreakBonus[] = [
    { consecutiveWins: 2, bonusPoints: 3 },
    { consecutiveWins: 3, bonusPoints: 6 },
    { consecutiveWins: 4, bonusPoints: 9 },
    { consecutiveWins: 5, bonusPoints: 12 },
];

/**
 * Returns the streak bonus points that apply at a given number of consecutive wins.
 * Returns 0 for streaks shorter than 2.
 */
export function getStreakBonus(consecutiveWins: number): number {
    let bonus = 0;
    for (const entry of STREAK_BONUSES) {
        if (consecutiveWins >= entry.consecutiveWins) {
            bonus = entry.bonusPoints;
        }
    }
    return bonus;
}
