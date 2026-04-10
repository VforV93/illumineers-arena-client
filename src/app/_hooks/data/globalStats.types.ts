// Domain types for global (server-wide) game statistics.
// Mirrors the backend interfaces from MongoDBInterfaces.ts.

export interface IOtpOtdContextStats {
    matchmakingType: string;
    format: string;
    mode: string;
    setId: string;

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // Game-level stats (each individual game)
    totalGames: number;
    otpWins: number;   // games won by the player who went first
    otdWins: number;   // games won by the player who went second
    draws: number;

    // Match-level stats (a match = a Bo3 set; for Bo1: match === game)
    totalMatches: number;
    matchOtpWins: number;  // matches won by game-1 first player
    matchOtdWins: number;  // matches won by game-1 second player
    matchDraws: number;
}

export interface IWinLossDraws {
    wins: number;
    losses: number;
    draws: number;
}

export interface IOtpOtdColorPairStats {
    matchmakingType: string;
    format: string;
    mode: string;
    setId: string;
    colorPair: string; // sorted ink colors, e.g. "amber/steel"

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // Game-level stats with proper OTP/OTD breakdown
    totalGames: number;
    total?: IWinLossDraws;
    otp?: IWinLossDraws;   // games where this color pair went first
    otd?: IWinLossDraws;   // games where this color pair went second

    // DEPRECATED flat fields (backward compat with old aggregated data)
    otpWins: number;
    otdWins: number;
    draws: number;

    // Match-level stats
    totalMatches: number;
    matchTotal?: IWinLossDraws;
    matchOtp?: IWinLossDraws;
    matchOtd?: IWinLossDraws;

    // DEPRECATED flat match fields
    matchOtpWins: number;
    matchOtdWins: number;
    matchDraws: number;
}

export interface IArchetypeMatchupStats {
    matchmakingType: string;
    format: string;
    mode: string;
    setId: string;
    sideA: string; // lower alphabetically, e.g. "amber/steel"
    sideB: string; // higher alphabetically, e.g. "amethyst/steel"

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // Game-level stats
    games: number;
    sideAWins: number;
    sideBWins: number;
    draws: number;

    // OTP/OTD per-side (optional — new data only)
    sideAOtpWins?: number;
    sideAOtdWins?: number;
    sideBOtpWins?: number;
    sideBOtdWins?: number;

    // Match-level stats
    totalMatches: number;
    matchSideAWins: number;
    matchSideBWins: number;
    matchDraws: number;
}

export interface IRollupSummary {
    totalGames: number;
    uniquePlayers: number;

    totalDraws: number;
    firstPlayerWins: number;
    firstPlayerGames: number;
    closeGames: number;

    avgDurationMs: number | null;
    minDurationMs: number | null;
    maxDurationMs: number | null;
    avgTurnNumber: number | null;

    avgWinnerLore: number | null;
    avgLoserLore: number | null;
    avgLoreDifference: number | null;
}

export interface ISetGameStatsEntity extends IRollupSummary {
    _id?: string;
    setId: string;

    byMatchmakingType: Record<string, number>;
    byFormat: Record<string, number>;
    byMode: Record<string, number>;

    otpOtdByContext: IOtpOtdContextStats[];
    otpOtdByColorPair: IOtpOtdColorPairStats[];
    archetypeMatchups: IArchetypeMatchupStats[];

    computedAt: string;
}

export interface IWeeklyGameStatsEntity extends IRollupSummary {
    _id?: string;
    weekId: string;    // "YYYY-Www", e.g. "2026-W14" (ISO 8601)
    weekStart: string; // "YYYY-MM-DD" Monday
    weekEnd: string;   // "YYYY-MM-DD" Sunday

    byMatchmakingType: Record<string, number>;
    byFormat: Record<string, number>;
    byMode: Record<string, number>;
    bySetId: Record<string, number>;

    otpOtdByContext: IOtpOtdContextStats[];
    otpOtdByColorPair: IOtpOtdColorPairStats[];
    archetypeMatchups: IArchetypeMatchupStats[];

    computedAt: string;
}

export type IWeekSummary = {
    weekId: string;
    weekStart: string;
    weekEnd: string;
};

/** Derived/computed type for KPI card display */
export interface IGlobalOverviewStats {
    totalGames: number;
    uniquePlayers: number;
    avgTurnNumber: number | null;
    avgDurationMs: number | null;
    /** OTP advantage: (otpWins / decisiveGames) - 0.5 expressed as fraction */
    otpAdvantage: number | null;
    otpWinRate: number | null;
    otdWinRate: number | null;
    drawRate: number | null;
    // Match-level equivalents (null if no Bo3 data)
    totalMatches: number;
    matchOtpWinRate: number | null;
    matchOtdWinRate: number | null;
    matchDrawRate: number | null;
}

export interface GlobalStatsFilters {
    matchmakingType?: string;
    format?: string;
    mode?: string;
    /** Optional setId filter for weekly mode with a specific set selected */
    setId?: string;
}

/** A single cell in the matchup matrix */
export interface IMatrixCell {
    rowColor: string;   // e.g. "amber/steel"
    colColor: string;   // e.g. "amethyst/ruby"
    games: number;
    winRate: number;    // fraction 0-1, row's win rate vs col
    otpWinRate: number | null;
    otdWinRate: number | null;
    isMirror: boolean;
    // Match-level
    matches: number;
    matchWinRate: number | null;
    matchOtpWinRate: number | null;
    matchOtdWinRate: number | null;
}

export interface IMatchupMatrixData {
    colorPairs: string[]; // sorted list of all color pairs present
    cells: IMatrixCell[];
}
