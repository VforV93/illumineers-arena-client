import type { Role } from "@/app/_utils/roleUtils";

/** Frontend-friendly representation of IPlayerSnapshot */
export interface IPlayerSnapshotClient {
    userId: string;
    username: string;
    role: Role;
    avatar?: string;
    cardback?: string;
}

/** Rank snapshot as returned by the API (MMR stripped server-side) */
export interface IPlayerRankSnapshotClient {
    pointsBefore?: number;
    pointsAfter?: number;
    tierBefore?: string;    // pre-formatted, e.g. "Glimmer Caller - 2"
    tierAfter?: string;
    streakBefore?: number;
    streakAfter?: number;
    isMasterIllumineer?: boolean;
    masterRankBefore?: number;
    masterRankAfter?: number;
}

/** A game record as returned by the API (chatLog excluded) */
export interface IGameRecordClient {
    gameId: string;
    matchId: string;
    sequenceNumber: number;
    gameFormat: string;
    gamesToWinMode: string;
    matchmakingType?: string;
    player1Id: string;
    player2Id: string;
    player1DeckId: string;
    player2DeckId: string;
    player1DeckColors?: string[];
    player2DeckColors?: string[];
    winnerId: string | "draw";
    firstPlayerId?: string;
    firstPlayerChooserId?: string;
    gameWinHistory: {
        gamesToWinMode: string;
        winnerIdsInOrder?: string[];
        [key: string]: unknown;
    };
    bo3SetEndResult?: {
        endedReason: string;
        concedingPlayerId?: string;
        timeoutPlayerId?: string;
    };
    startedAt: string;
    endedAt: string;
    durationMs?: number;
    turnNumber?: number;
    endedReason?: string;
    player1Lore: number;
    player2Lore: number;
    setId: string;
    player1Snapshot: IPlayerSnapshotClient;
    player2Snapshot: IPlayerSnapshotClient;
    player1RankSnapshot?: IPlayerRankSnapshotClient;
    player2RankSnapshot?: IPlayerRankSnapshotClient;
}

/** Normalized game record from the current user's perspective */
export interface IMyGameRecord {
    gameId: string;
    matchId: string;
    sequenceNumber: number;
    gameFormat: string;
    gamesToWinMode: string;
    matchmakingType?: string;
    result: "win" | "loss" | "draw";
    wasOtp: boolean;
    myLore: number;
    opponentLore: number;
    myDeckId: string;
    myDeckColors?: string[];
    opponentDeckId: string;
    opponentDeckColors?: string[];
    opponentSnapshot: IPlayerSnapshotClient;
    turnNumber?: number;
    durationMs?: number;
    endedReason?: string;
    startedAt: string;
    endedAt: string;
    setId: string;
    bo3Score?: string;
    bo3SetEndResult?: { endedReason: string; concedingPlayerId?: string; timeoutPlayerId?: string };
    rankChange?: {
        tierBefore?: string;       // e.g. "Glimmer Caller - 2"
        tierAfter?: string;
        pointsBefore?: number;
        pointsAfter?: number;
        isMasterIllumineer?: boolean;
        masterRankBefore?: number;
        masterRankAfter?: number;
    };
}

/** Page of game history results */
export interface IGameHistoryPage {
    games: IGameRecordClient[];
    nextCursor: string | null;
}

/** Aggregated game stats from game records */
export interface IGameStats {
    total: number;
    wins: number;
    losses: number;
    draws: number;
    otpGames: number;
    otpWins: number;
    otdGames: number;
    otdWins: number;
}

/** Aggregated match-level stats (Bo3 matches) */
export interface IMatchStats {
    totalMatches: number;
    matchWins: number;
    matchLosses: number;
    matchDraws: number;
    otpMatches: number;
    otpMatchWins: number;
    otdMatches: number;
    otdMatchWins: number;
}

/** Filter parameters shared across game-history and stats query hooks */
export interface GameHistoryFilters {
    setIds?: string[];
    matchmakingTypes?: string[];
    gameFormats?: string[];
    modes?: string[];
    startDate?: string;
    endDate?: string;
}
