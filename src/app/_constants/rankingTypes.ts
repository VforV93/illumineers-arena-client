export enum RankTier {
    InkInitiate = 'Ink Initiate',
    GlimmerCaller = 'Glimmer Caller',
    LoreSeeker = 'Lore Seeker',
    IlluminaryAdept = 'Illuminary Adept',
    MasterIllumineer = 'Master Illumineer',
}

export interface IRankingSummary {
    tier?: RankTier;
    subTier?: number | null;
    points?: number;
    winStreak?: number;
    isMasterIllumineer?: boolean;
    /** Match-level W/L/D counters for this season */
    wins?: number;
    losses?: number;
    draws?: number;
    // Season peak — highest rank reached this season (cleared at season reset)
    peakPoints?: number;
    peakTier?: RankTier;
    peakSubTier?: number | null;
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
    isMasterIllumineer?: boolean;
    masterRankBefore?: number;
    masterRankAfter?: number;
}

/** Tier visual configuration for the frontend */
export interface ITierVisual {
    tier: RankTier;
    subTier: number | null;
    color: string;
    label: string;
}

/** A single tier/sub-tier entry as returned by the backend tierConfig */
export interface ITierDefinition {
    tier: RankTier;
    subTier: number | null;
    pointsThreshold: number;
    winPoints: number;
    lossPoints: number;
    canDeRank: boolean;
    hasStreakBonus: boolean;
}

// ── Weekly Reward Config (mirrors backend MongoDBInterfaces) ──────────────

export interface IWeeklyRewardThreshold {
    minGames: number;
    multiplier: number;
}

export interface ITierSubTierReward {
    tier: number;        // numeric RankTier index: 0=InkInitiate … 4=MasterIllumineer
    subTier: number | null;
    tix: number;
}

export interface IWeeklyMiTopReward {
    topPercent: number;  // 5 | 10 | 25 | 50
    tix: number;
}

export interface IWeeklyRewardConfig {
    enabled: boolean;
    tixByTierAndSubTier: ITierSubTierReward[];
    gamesThresholds: IWeeklyRewardThreshold[];
    eligibleMatchmakingTypes: string[];
    modeMultipliers?: Record<string, number>;
    miTopRewards?: IWeeklyMiTopReward[];
}

// ── Season Config (mirrors backend MongoDBInterfaces) ─────────────────────

export interface ISeasonEndRewardConfig {
    enabled: boolean;
    tixByTier: Record<string, number>;  // JSON keys are stringified numeric RankTier indices
}

export interface ISeasonConfig {
    endReward: ISeasonEndRewardConfig;
}

/**
 * Maps numeric RankTier backend indices (0–4) to frontend RankTier enum values.
 * Used when rendering ITierSubTierReward and ISeasonEndRewardConfig rows.
 */
export const NUMERIC_TIER_TO_RANK_TIER: Record<number, RankTier> = {
    0: RankTier.InkInitiate,
    1: RankTier.GlimmerCaller,
    2: RankTier.LoreSeeker,
    3: RankTier.IlluminaryAdept,
    4: RankTier.MasterIllumineer,
};

/** Full ranking tier config as returned by GET /get-ranking */
export interface IRankingTierConfig {
    tierProgression: ITierDefinition[];
    streakBonuses: IStreakBonus[];
    version: number;
    isActive: boolean;
    validFrom: string;   // ISO date string — season start
    validTo: string;     // ISO date string — season end
    setId: string;       // references lorcanaSets collection
    weeklyRewardConfig?: IWeeklyRewardConfig;
    seasonConfig?: ISeasonConfig;
}

/** Colors for each tier */
export const TIER_COLORS: Record<RankTier, string> = {
    [RankTier.InkInitiate]: '#BD6CA9',        // Mauve
    [RankTier.GlimmerCaller]: '#B0641E',      // Bronze
    [RankTier.LoreSeeker]: '#A0A0AF',         // Silver
    [RankTier.IlluminaryAdept]: '#FFC81E',    // Gold
    [RankTier.MasterIllumineer]: '#4C99F6',   // Platinum
};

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

/** Maps both canonical RankTier values and legacy no-space key names to the correct RankTier */
const TIER_STRING_MAP_PARSE: Record<string, RankTier> = {
    // Canonical values (from Lobby.ts / production data)
    "Ink Initiate": RankTier.InkInitiate,
    "Glimmer Caller": RankTier.GlimmerCaller,
    "Lore Seeker": RankTier.LoreSeeker,
    "Illuminary Adept": RankTier.IlluminaryAdept,
    "Master Illumineer": RankTier.MasterIllumineer,
    // Legacy no-space names (old seed data)
    "InkInitiate": RankTier.InkInitiate,
    "GlimmerCaller": RankTier.GlimmerCaller,
    "LoreSeeker": RankTier.LoreSeeker,
    "IlluminaryAdept": RankTier.IlluminaryAdept,
};

/**
 * Parses a stored tier string like "Glimmer Caller - 2" into { tier, subTier }.
 * Returns null for undefined input or unrecognized tier names.
 */
export function parseTierString(s: string | undefined): { tier: RankTier; subTier: number | null } | null {
    if (!s) return null;
    const dashIdx = s.lastIndexOf(" - ");
    const baseName = dashIdx === -1 ? s : s.slice(0, dashIdx);
    const tier = TIER_STRING_MAP_PARSE[baseName];
    if (!tier) return null;
    const subTier = dashIdx === -1 ? null : parseInt(s.slice(dashIdx + 3), 10);
    return { tier, subTier: isNaN(subTier as number) ? null : (subTier as number) };
}

// --- Tix Wallet ---

export enum TixRewardReason {
    WeeklyRankReward  = 'weeklyRankReward',
    SeasonEndReward   = 'seasonEndReward',
    DailyObjective    = 'dailyObjective',
    WeeklyObjective   = 'weeklyObjective',
    AdminGrant        = 'adminGrant',
}

export interface ITixLedgerEntry {
    _id?: string;
    userId: string;
    amount: number;
    balanceAfter: number;
    reason: TixRewardReason;
    dedupKey: string;
    seasonId?: string;
    weekId?: string;
    gameId?: string;
    objectiveId?: string;
    metadata?: Record<string, unknown>;
    createdAt: string;
}

export interface IUserWalletEntity {
    userId: string;
    tixBalance: number;
    updatedAt: string;
}
