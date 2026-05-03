import type { IGameRecordClient, IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";
import type { IDeckCard } from "@/app/_hooks/data/cards";
import { downloadCsvLines, formatCsvRow } from "@/app/_utils/csvExport";
import { parseRole } from "@/app/_utils/roleUtils";
import { scoreToResult } from "./shared";
import type { GameResult } from "./shared";

/**
 * Computes the authoritative match-level result from the current user's perspective.
 * A mid-match forfeit (concede or timeout) overrides the score-based result.
 */
export function getMatchResult(game: IMyGameRecord, myUserId: string): GameResult {
    const forfeitingId = game.bo3SetEndResult?.concedingPlayerId ?? game.bo3SetEndResult?.timeoutPlayerId;
    return forfeitingId
        ? (forfeitingId === myUserId ? "loss" : "win")
        : (game.bo3Score ? scoreToResult(game.bo3Score) : game.result);
}

// ---------------------------------------------------------------------------
// Deck card type utilities
// ---------------------------------------------------------------------------

/**
 * Normalizes raw card type strings to display-ready canonical names.
 * Handles compound types like "action - song" → "Song".
 */
export function normalizeType(type: string): string {
    const lower = type.toLowerCase();
    if (lower.includes("song")) return "Song";
    if (lower.includes("action")) return "Action";
    if (lower.includes("character")) return "Character";
    if (lower.includes("item")) return "Item";
    if (lower.includes("location")) return "Location";
    return type.charAt(0).toUpperCase() + type.slice(1);
}

/** Groups deck cards by their normalized type. */
export function groupCardsByType(cards: IDeckCard[]): Map<string, IDeckCard[]> {
    const groups = new Map<string, IDeckCard[]>();
    for (const card of cards) {
        const normalized = normalizeType(card.type ?? "Other");
        const existing = groups.get(normalized) ?? [];
        existing.push(card);
        groups.set(normalized, existing);
    }
    return groups;
}

/** Returns total card count (summing each entry's count) keyed by normalized type. */
export function countByType(cards: IDeckCard[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const card of cards) {
        const normalized = normalizeType(card.type ?? "Other");
        counts.set(normalized, (counts.get(normalized) ?? 0) + card.count);
    }
    return counts;
}

/** Returns the total number of cards in a deck (sum of all counts). */
export function getTotalCount(cards: IDeckCard[]): number {
    return cards.reduce((sum, c) => sum + c.count, 0);
}

/**
 * Normalizes a game record from the current user's perspective.
 * Determines which player is "me" and flips fields accordingly.
 */
export function normalizeGameRecord(
    record: IGameRecordClient,
    myUserId: string
): IMyGameRecord {
    const isPlayer1 = record.player1Id === myUserId;

    const myLore = isPlayer1 ? record.player1Lore : record.player2Lore;
    const opponentLore = isPlayer1 ? record.player2Lore : record.player1Lore;
    const myDeckId = isPlayer1 ? record.player1DeckId : record.player2DeckId;
    const myDeckColors = isPlayer1 ? record.player1DeckColors : record.player2DeckColors;
    const opponentDeckId = isPlayer1 ? record.player2DeckId : record.player1DeckId;
    const opponentDeckColors = isPlayer1 ? record.player2DeckColors : record.player1DeckColors;
    const rawOpponentSnapshot = isPlayer1 ? record.player2Snapshot : record.player1Snapshot;
    const opponentSnapshot = { ...rawOpponentSnapshot, role: parseRole(rawOpponentSnapshot.role) };

    let result: "win" | "loss" | "draw";
    if (record.winnerId === "draw") {
        result = "draw";
    } else if (record.winnerId === myUserId) {
        result = "win";
    } else {
        result = "loss";
    }

    const wasOtp = record.firstPlayerId === myUserId;

    // Compute Bo3 score from win history
    let bo3Score: string | undefined;
    if (
        record.gamesToWinMode === "bestOfThree" &&
        record.gameWinHistory?.winnerIdsInOrder
    ) {
        bo3Score = computeBo3Score(
            record.gameWinHistory.winnerIdsInOrder,
            myUserId
        );
    }

    // Extract rank snapshot from my perspective (flip based on isPlayer1)
    let rankChange: IMyGameRecord['rankChange'];
    const mySnapshot = isPlayer1 ? record.player1RankSnapshot : record.player2RankSnapshot;
    if (mySnapshot) {
        rankChange = {
            tierBefore: mySnapshot.tierBefore,
            tierAfter: mySnapshot.tierAfter,
            pointsBefore: mySnapshot.pointsBefore,
            pointsAfter: mySnapshot.pointsAfter,
            isMasterIllumineer: mySnapshot.isMasterIllumineer,
            masterRankBefore: mySnapshot.masterRankBefore,
            masterRankAfter: mySnapshot.masterRankAfter,
        };
    }

    return {
        gameId: record.gameId,
        matchId: record.matchId,
        sequenceNumber: record.sequenceNumber,
        gameFormat: record.gameFormat,
        gamesToWinMode: record.gamesToWinMode,
        matchmakingType: record.matchmakingType,
        result,
        wasOtp,
        myLore,
        opponentLore,
        myDeckId,
        myDeckColors,
        opponentDeckId,
        opponentDeckColors,
        opponentSnapshot,
        turnNumber: record.turnNumber,
        durationMs: record.durationMs,
        endedReason: record.endedReason,
        startedAt: record.startedAt,
        endedAt: record.endedAt,
        setId: record.setId,
        bo3Score,
        bo3SetEndResult: record.bo3SetEndResult,
        rankChange,
    };
}

/**
 * Computes the Bo3 score string from my perspective.
 * e.g. "2-1", "0-2", "1-1"
 */
export function computeBo3Score(
    winnerIdsInOrder: string[],
    myUserId: string
): string {
    let myWins = 0;
    let opponentWins = 0;
    for (const winnerId of winnerIdsInOrder) {
        if (winnerId === "draw") continue;
        if (winnerId === myUserId) {
            myWins++;
        } else {
            opponentWins++;
        }
    }
    return `${myWins}-${opponentWins}`;
}

/**
 * Returns true if a Bo3 match representative record represents a completed match.
 * A match is complete if any explicit end result is recorded (concession, one-player timeout,
 * both-players timeout, or natural 2-win) — all four variants carry a bo3SetEndResult stamp.
 * Incomplete matches (server crashes mid-match) have no bo3SetEndResult and no 2-win score.
 */
export function isMatchComplete(record: IMyGameRecord): boolean {
    // Any stamped bo3SetEndResult means the match was definitively concluded.
    // This covers all four end reasons: Concede, OnePlayerLobbyTimeout,
    // BothPlayersLobbyTimeout, and WonTwoGames.
    if (record.bo3SetEndResult) {
        return true;
    }
    // Fallback: natural 2-win completion (covers older records that may lack bo3SetEndResult)
    if (record.bo3Score) {
        const parts = record.bo3Score.split("-");
        const myWins = parseInt(parts[0] ?? "0", 10);
        const oppWins = parseInt(parts[1] ?? "0", 10);
        return myWins >= 2 || oppWins >= 2;
    }
    return false;
}

/**
 * Formats a duration in ms to a human-readable string like "4m 32s".
 */
export function formatDuration(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return `${seconds}s`;
    return `${minutes}m ${seconds}s`;
}

/**
 * Formats an ISO date string to a relative "time ago" string.
 * - Under 1h: "Xm ago"
 * - 1-24h: "Xh ago"
 * - 1-7d: "Xd ago"
 * - Older: "Mon DD" (e.g. "Apr 5")
 */
export function formatTimeAgo(isoDate: string): string {
    const now = Date.now();
    const then = new Date(isoDate).getTime();
    const diffMs = now - then;
    const diffMin = Math.floor(diffMs / 60_000);
    const diffHours = Math.floor(diffMs / 3_600_000);
    const diffDays = Math.floor(diffMs / 86_400_000);

    if (diffMin < 1) return "just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    const date = new Date(isoDate);
    const month = date.toLocaleString("en-US", { month: "short" });
    const day = date.getDate();
    return `${month} ${day}`;
}

/** Filter metadata prepended to exported CSVs */
export interface CsvFilterMeta {
    sets: string[];       // human-readable set names, or ["All Sets"]
    queues: string[];     // e.g. ["Quick", "Bot"] or ["All Queues"]
    formats: string[];    // e.g. ["Core"] or ["All Formats"]
    modes: string[];      // e.g. ["Best of One"] or ["All Modes"]
    startDate?: string;   // ISO date or undefined
    endDate?: string;     // ISO date or undefined
}

function buildFilterRows(meta: CsvFilterMeta): string[] {
    const fromDate = meta.startDate ? meta.startDate.slice(0, 10) : "beginning";
    const toDate = meta.endDate ? meta.endDate.slice(0, 10) : "now";
    return [
        formatCsvRow(["Set", "Queue", "Format", "Mode", "From", "To"]),
        formatCsvRow([
            meta.sets.join(", "),
            meta.queues.join(", "),
            meta.formats.join(", "),
            meta.modes.join(", "),
            fromDate,
            toDate,
        ]),
    ];
}

/**
 * Exports an array of game records to a CSV file download.
 */
export function exportGamesToCsv(games: IMyGameRecord[], filename: string, filters?: CsvFilterMeta): void {
    const filterRows = filters ? buildFilterRows(filters) : [];
    const header = formatCsvRow([
        "Result",
        "My Deck",
        "Opponent Deck",
        "Opponent",
        "My Lore",
        "Opponent Lore",
        "Turns",
        "OTP/OTD",
        "Date",
        "Game ID",
        "Match ID",
        "Mode",
    ]);
    const rows = games.map((g) =>
        formatCsvRow([
            g.result,
            g.myDeckColors?.join("/") ?? "unknown",
            g.opponentDeckColors?.join("/") ?? "unknown",
            g.opponentSnapshot.username,
            g.myLore,
            g.opponentLore,
            g.turnNumber ?? "",
            g.wasOtp ? "OTP" : "OTD",
            new Date(g.endedAt).toISOString(),
            g.gameId,
            g.matchId,
            g.gamesToWinMode === "bestOfThree" ? "Bo3" : "Bo1",
        ])
    );
    downloadCsvLines([...filterRows, "", header, ...rows], filename);
}

/**
 * Exports an array of Bo3 match records to a CSV file download.
 */
export function exportMatchesToCsv(matches: IMyGameRecord[], filename: string, myUserId: string, filters?: CsvFilterMeta): void {
    const filterRows = filters ? buildFilterRows(filters) : [];
    const header = formatCsvRow(["Result", "Score", "My Deck", "Opponent Deck", "Opponent", "Date", "Match ID"]);
    const rows = matches.map((g) => {
        const result = getMatchResult(g, myUserId);
        return formatCsvRow([
            result,
            g.bo3Score ?? "",
            g.myDeckColors?.join("/") ?? "unknown",
            g.opponentDeckColors?.join("/") ?? "unknown",
            g.opponentSnapshot.username,
            new Date(g.endedAt).toISOString(),
            g.matchId,
        ]);
    });
    downloadCsvLines([...filterRows, "", header, ...rows], filename);
}

/**
 * Groups Bo3 game records by matchId and returns one summary per match
 * using the latest game (highest sequenceNumber) as the representative record.
 * wasOtp is overridden from game 1 (lowest sequenceNumber) so OTP/OTD always
 * reflects who went first in the match, not who went first in the final game.
 */
export function groupBo3ByMatch(records: IMyGameRecord[]): IMyGameRecord[] {
    const matchMap = new Map<string, IMyGameRecord>();     // highest sequenceNumber
    const firstGameMap = new Map<string, IMyGameRecord>(); // lowest sequenceNumber

    for (const record of records) {
        // Track game 1 (lowest sequenceNumber) for OTP/OTD
        const existingFirst = firstGameMap.get(record.matchId);
        if (!existingFirst || record.sequenceNumber < existingFirst.sequenceNumber) {
            firstGameMap.set(record.matchId, record);
        }
        // Track last game (highest sequenceNumber) as representative
        const existing = matchMap.get(record.matchId);
        if (!existing || record.sequenceNumber > existing.sequenceNumber) {
            matchMap.set(record.matchId, record);
        }
    }

    return Array.from(matchMap.values())
        .filter(isMatchComplete)
        .sort((a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime())
        .map((representative) => {
            const firstGame = firstGameMap.get(representative.matchId);
            // Override wasOtp with game 1's value whenever it differs from the representative
            if (firstGame && firstGame.sequenceNumber !== representative.sequenceNumber) {
                return { ...representative, wasOtp: firstGame.wasOtp };
            }
            return representative;
        });
}
