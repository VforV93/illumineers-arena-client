// Domain types for deck statistics — lives in the data layer so both
// query hooks and UI components can import without a layering violation.

export type GameResult = "win" | "loss" | "draw";

export interface IWinLossRecord {
    wins: number;
    losses: number;
    draws: number;
}

export interface IStatBlock {
    total: IWinLossRecord;
    otp: IWinLossRecord; // On The Play (went first)
    otd: IWinLossRecord; // On The Draw (went second)
}

export interface IColorMatchupRecord {
    opponentColors: string; // sorted alphabetically, e.g. "amber/steel"
    total: IWinLossRecord;
    otp: IWinLossRecord;
    otd: IWinLossRecord;
}

export interface IStatBreakdown {
    matchmakingType: string;
    format: string;
    mode: string;
    setId: string;
    stats: IStatBlock;
    matchups: IColorMatchupRecord[];
    currentWinStreak: number;
    longestWinStreak: number;
    matchStats?: IStatBlock;
    matchMatchups?: IColorMatchupRecord[];
    currentMatchWinStreak?: number;
    longestMatchWinStreak?: number;
    byTurn: Record<number, IStatBlock>;
    byTurnMatch: Record<number, IStatBlock>;
}

export interface IRecentGameResult {
    gameId: string;
    result: GameResult;
    opponentColors: string;
    matchmakingType: string;
    format: string;
    mode: string;
    setId: string;
    otp: boolean;
    playedAt: string;
    /** Omitted on older persisted stats rows. */
    turnNumber?: number;
}

export interface IDeckStatsEntity {
    deckId: string;
    userId: string;
    overall: IStatBlock;
    overallByTurn: Record<number, IStatBlock>;
    overallMatchByTurn: Record<number, IStatBlock>;
    breakdowns: IStatBreakdown[];
    recentResults: IRecentGameResult[];
    updatedAt: string;
}

// ---- Filter types (used by utils and UI) ----

export interface AvailableFilters {
    setIds: string[];
    matchmakingTypes: string[];
    formats: string[];
    modes: string[];
}

export interface StatsFilters {
    setId?: string;
    matchmakingType?: string;
    format?: string;
    mode?: string;
}

/** Alias for StatsFilters, used in multi-deck contexts. */
export type BreakdownFilters = StatsFilters;

export interface CsvExportData {
    deckName: string;
    deckCards: Array<{ name: string; count: number }>;
    additionalDeckNames: string[];
    additionalDeckCards: Array<Array<{ name: string; count: number }>>;
    overall: IStatBlock;
    matchups: IColorMatchupRecord[];
    bo3Overall?: IStatBlock;
    bo3Matchups?: IColorMatchupRecord[];
    filters: StatsFilters;
}
