import type {
    IOtpOtdContextStats,
    IOtpOtdColorPairStats,
    IArchetypeMatchupStats,
    IArchetypeWinLossDraws,
    IGlobalOverviewStats,
    GlobalStatsFilters,
    IMatchupMatrixData,
    IMatrixCell,
    IWinLossDraws,
} from "@/app/_hooks/data/globalStats.types";
import type { IColorMatchupRecord } from "@/app/_hooks/data/deckStats.types";

/**
 * Queue types that are excluded from Meta Insights entirely.
 * Bot and Private matches don't represent competitive meta signal, so they're
 * filtered out of every KPI, chart, table, and matrix on the /Stats page.
 * The underlying aggregated documents still contain these entries — the
 * exclusion is purely a client-side display filter.
 */
const META_INSIGHTS_EXCLUDED_QUEUES: ReadonlySet<string> = new Set([
    "Bot",
    "Private",
]);

// ---------------------------------------------------------------------------
// Filter helpers
// ---------------------------------------------------------------------------

function matchesFilter(
    entry: { matchmakingType: string; format: string; mode: string; setId: string },
    filters: GlobalStatsFilters
): boolean {
    // Meta Insights permanently excludes Bot and Private matches.
    if (META_INSIGHTS_EXCLUDED_QUEUES.has(entry.matchmakingType)) return false;
    if (filters.matchmakingType && entry.matchmakingType !== filters.matchmakingType) return false;
    if (filters.format && entry.format !== filters.format) return false;
    if (filters.mode && entry.mode !== filters.mode) return false;
    if (filters.setId && entry.setId !== filters.setId) return false;
    return true;
}

// ---------------------------------------------------------------------------
// Available filters
// ---------------------------------------------------------------------------

export interface AvailableGlobalFilters {
    matchmakingTypes: string[];
    formats: string[];
    modes: string[];
}

/**
 * Extracts unique filter dimension values from the context stats array.
 */
export function getAvailableGlobalFilters(
    contextStats: IOtpOtdContextStats[]
): AvailableGlobalFilters {
    const matchmakingTypes = new Set<string>();
    const formats = new Set<string>();
    const modes = new Set<string>();

    for (const entry of contextStats) {
        if (
            entry.matchmakingType &&
            !META_INSIGHTS_EXCLUDED_QUEUES.has(entry.matchmakingType)
        ) {
            matchmakingTypes.add(entry.matchmakingType);
        }
        if (entry.format) formats.add(entry.format);
        if (entry.mode) modes.add(entry.mode);
    }

    return {
        matchmakingTypes: Array.from(matchmakingTypes).sort(),
        formats: Array.from(formats).sort(),
        modes: Array.from(modes).sort(),
    };
}

// ---------------------------------------------------------------------------
// Context stats aggregation → KPI overview
// ---------------------------------------------------------------------------

/**
 * Aggregates matching context stat entries into a single overview KPI block.
 */
export function aggregateContextStats(
    entries: IOtpOtdContextStats[],
    filters: GlobalStatsFilters
): IGlobalOverviewStats {
    const matching = entries.filter((e) => matchesFilter(e, filters));

    let totalGames = 0;
    let uniquePlayers = 0;
    let otpWins = 0;
    let otdWins = 0;
    let draws = 0;
    let totalMatches = 0;
    let matchOtpWins = 0;
    let matchOtdWins = 0;
    let matchDraws = 0;

    let weightedDuration = 0;
    let durationGames = 0;
    let weightedTurns = 0;
    let turnGames = 0;

    for (const e of matching) {
        totalGames += e.totalGames;
        uniquePlayers += e.uniquePlayers;
        otpWins += e.otpWins;
        otdWins += e.otdWins;
        draws += e.draws;
        totalMatches += e.totalMatches;
        matchOtpWins += e.matchOtpWins;
        matchOtdWins += e.matchOtdWins;
        matchDraws += e.matchDraws;

        if (e.avgDurationMs != null && e.totalGames > 0) {
            weightedDuration += e.avgDurationMs * e.totalGames;
            durationGames += e.totalGames;
        }
        if (e.avgTurnNumber != null && e.totalGames > 0) {
            weightedTurns += e.avgTurnNumber * e.totalGames;
            turnGames += e.totalGames;
        }
    }

    const avgDurationMs = durationGames > 0 ? weightedDuration / durationGames : null;
    const avgTurnNumber = turnGames > 0 ? weightedTurns / turnGames : null;
    const decisiveGames = totalGames - draws;
    const otpWinRate = totalGames > 0 ? otpWins / totalGames : null;
    const otdWinRate = totalGames > 0 ? otdWins / totalGames : null;
    const drawRate = totalGames > 0 ? draws / totalGames : null;
    const otpAdvantage =
        decisiveGames > 0 ? otpWins / decisiveGames - 0.5 : null;

    const decisiveMatches = totalMatches - matchDraws;
    const matchOtpWinRate =
        totalMatches > 0 ? matchOtpWins / totalMatches : null;
    const matchOtdWinRate =
        totalMatches > 0 ? matchOtdWins / totalMatches : null;
    const matchDrawRate =
        totalMatches > 0 ? matchDraws / totalMatches : null;

    // uniquePlayers is an upper bound (summed across contexts), not deduplicated.
    // We surface it as-is for KPI display.
    void decisiveMatches; // acknowledged: calculated but not directly displayed

    return {
        totalGames,
        uniquePlayers,
        avgTurnNumber,
        avgDurationMs,
        otpAdvantage,
        otpWinRate,
        otdWinRate,
        drawRate,
        totalMatches,
        matchOtpWinRate,
        matchOtdWinRate,
        matchDrawRate,
    };
}

// ---------------------------------------------------------------------------
// Color pair stats → matchup records
// ---------------------------------------------------------------------------

type WldExtractor = (e: IOtpOtdColorPairStats) => {
    eTotal: IWinLossDraws;
    eOtp: IWinLossDraws;
    eOtd: IWinLossDraws;
};

/**
 * Shared accumulation loop for both game-level and match-level color-pair
 * aggregation. Groups entries by colorPair, merges win/loss/draw counts,
 * and returns records sorted descending by total games played.
 */
function accumulateColorPairRecords(
    entries: IOtpOtdColorPairStats[],
    filters: GlobalStatsFilters,
    extract: WldExtractor
): IColorMatchupRecord[] {
    const map = new Map<string, { total: IWinLossDraws; otp: IWinLossDraws; otd: IWinLossDraws }>();

    for (const e of entries) {
        if (!matchesFilter(e, filters)) continue;
        const { eTotal, eOtp, eOtd } = extract(e);

        const existing = map.get(e.colorPair);
        if (existing) {
            existing.total.wins += eTotal.wins;
            existing.total.losses += eTotal.losses;
            existing.total.draws += eTotal.draws;
            existing.otp.wins += eOtp.wins;
            existing.otp.losses += eOtp.losses;
            existing.otp.draws += eOtp.draws;
            existing.otd.wins += eOtd.wins;
            existing.otd.losses += eOtd.losses;
            existing.otd.draws += eOtd.draws;
        } else {
            map.set(e.colorPair, {
                total: { ...eTotal },
                otp: { ...eOtp },
                otd: { ...eOtd },
            });
        }
    }

    const records: IColorMatchupRecord[] = [];
    for (const [colorPair, agg] of map.entries()) {
        records.push({ opponentColors: colorPair, total: agg.total, otp: agg.otp, otd: agg.otd });
    }
    return records.sort((a, b) => {
        const ag = a.total.wins + a.total.losses + a.total.draws;
        const bg = b.total.wins + b.total.losses + b.total.draws;
        return bg - ag;
    });
}

/**
 * Converts global color pair stats into IColorMatchupRecord[] using game-level fields.
 */
export function colorPairStatsToMatchupRecords(
    entries: IOtpOtdColorPairStats[],
    filters: GlobalStatsFilters
): IColorMatchupRecord[] {
    return accumulateColorPairRecords(entries, filters, (e) => ({
        eTotal: e.total,
        eOtp: e.otp,
        eOtd: e.otd,
    }));
}

/**
 * Converts global color pair stats into IColorMatchupRecord[] using match-level fields.
 */
export function colorPairStatsToMatchMatchupRecords(
    entries: IOtpOtdColorPairStats[],
    filters: GlobalStatsFilters
): IColorMatchupRecord[] {
    return accumulateColorPairRecords(entries, filters, (e) => ({
        eTotal: e.matchTotal,
        eOtp: e.matchOtp,
        eOtd: e.matchOtd,
    }));
}

// ---------------------------------------------------------------------------
// Archetype matchups → matrix
// ---------------------------------------------------------------------------

// Helper to sum two IArchetypeWinLossDraws objects in-place.
function addWld(acc: IArchetypeWinLossDraws, src: IArchetypeWinLossDraws): void {
    acc.sideAWins += src.sideAWins;
    acc.sideBWins += src.sideBWins;
    acc.draws += src.draws;
}

// Helper to clone an IArchetypeWinLossDraws.
function cloneWld(src: IArchetypeWinLossDraws): IArchetypeWinLossDraws {
    return { sideAWins: src.sideAWins, sideBWins: src.sideBWins, draws: src.draws };
}

/**
 * Converts archetype matchup entries into a square matrix for the MatchupMatrix component.
 *
 * Key invariant: `data.otp` is the subset where sideA went first (sideA on the play).
 * - If row === sideA: row went first in data.otp, row went second in data.otd.
 * - If row === sideB: row went first in data.otd (sideB first = sideA second), row went second in data.otp.
 */
export function archetypeMatchupsToMatrix(
    entries: IArchetypeMatchupStats[],
    filters: GlobalStatsFilters
): IMatchupMatrixData {
    const colorPairSet = new Set<string>();
    const cellMap = new Map<
        string,
        {
            games: number;
            total: IArchetypeWinLossDraws;
            otp: IArchetypeWinLossDraws;
            otd: IArchetypeWinLossDraws;
            matches: number;
            matchTotal: IArchetypeWinLossDraws;
            matchOtp: IArchetypeWinLossDraws;
            matchOtd: IArchetypeWinLossDraws;
        }
    >();

    for (const e of entries) {
        if (!matchesFilter(e, filters)) continue;
        colorPairSet.add(e.sideA);
        colorPairSet.add(e.sideB);

        const key = `${e.sideA}|||${e.sideB}`;
        const existing = cellMap.get(key);
        if (existing) {
            existing.games += e.games;
            addWld(existing.total, e.total);
            addWld(existing.otp, e.otp);
            addWld(existing.otd, e.otd);
            existing.matches += e.totalMatches;
            addWld(existing.matchTotal, e.matchTotal);
            addWld(existing.matchOtp, e.matchOtp);
            addWld(existing.matchOtd, e.matchOtd);
        } else {
            cellMap.set(key, {
                games: e.games,
                total: cloneWld(e.total),
                otp: cloneWld(e.otp),
                otd: cloneWld(e.otd),
                matches: e.totalMatches,
                matchTotal: cloneWld(e.matchTotal),
                matchOtp: cloneWld(e.matchOtp),
                matchOtd: cloneWld(e.matchOtd),
            });
        }
    }

    const colorPairs = Array.from(colorPairSet).sort();
    const cells: IMatrixCell[] = [];

    for (const row of colorPairs) {
        for (const col of colorPairs) {
            if (row === col) {
                // Mirror: row === col === sideA === sideB.
                // sideA is a deterministic tiebreaker (alphabetically-first player id), not the OTP side.
                // Derive the true first-player-in-mirror win rate from the otp/otd buckets.
                const key = `${row}|||${col}`;
                const data = cellMap.get(key);
                if (data) {
                    const firstPlayerWins = data.otp.sideAWins + data.otd.sideBWins;
                    const otpGames = data.otp.sideAWins + data.otp.sideBWins + data.otp.draws;
                    const otdGames = data.otd.sideAWins + data.otd.sideBWins + data.otd.draws;
                    const firstPlayerGames = otpGames + otdGames;
                    const mirrorOtpRate =
                        firstPlayerGames > 0 ? firstPlayerWins / firstPlayerGames : null;

                    const matchFirstPlayerWins =
                        data.matchOtp.sideAWins + data.matchOtd.sideBWins;
                    const matchOtpGames =
                        data.matchOtp.sideAWins + data.matchOtp.sideBWins + data.matchOtp.draws;
                    const matchOtdGames =
                        data.matchOtd.sideAWins + data.matchOtd.sideBWins + data.matchOtd.draws;
                    const matchFirstPlayerGames = matchOtpGames + matchOtdGames;
                    const mirrorMatchOtpRate =
                        matchFirstPlayerGames > 0
                            ? matchFirstPlayerWins / matchFirstPlayerGames
                            : null;

                    const secondPlayerWins = data.otp.sideBWins + data.otd.sideAWins;
                    const mirrorOtdRate =
                        firstPlayerGames > 0 ? secondPlayerWins / firstPlayerGames : null;

                    const matchSecondPlayerWins =
                        data.matchOtp.sideBWins + data.matchOtd.sideAWins;
                    const mirrorMatchOtdRate =
                        matchFirstPlayerGames > 0
                            ? matchSecondPlayerWins / matchFirstPlayerGames
                            : null;

                    cells.push({
                        rowColor: row,
                        colColor: col,
                        games: data.games,
                        winRate: mirrorOtpRate ?? 0.5,
                        otpWinRate: mirrorOtpRate,
                        otdWinRate: mirrorOtdRate,
                        isMirror: true,
                        matches: data.matches,
                        matchWinRate: mirrorMatchOtpRate ?? 0.5,
                        matchOtpWinRate: mirrorMatchOtpRate,
                        matchOtdWinRate: mirrorMatchOtdRate,
                    });
                } else {
                    cells.push({
                        rowColor: row,
                        colColor: col,
                        games: 0,
                        winRate: 0.5,
                        otpWinRate: null,
                        otdWinRate: null,
                        isMirror: true,
                        matches: 0,
                        matchWinRate: null,
                        matchOtpWinRate: null,
                        matchOtdWinRate: null,
                    });
                }
                continue;
            }

            // Non-mirror: sideA is alphabetically lower.
            const sideA = row < col ? row : col;
            const key = `${sideA}|||${row < col ? col : row}`;
            const data = cellMap.get(key);

            if (!data || data.games === 0) {
                cells.push({
                    rowColor: row,
                    colColor: col,
                    games: 0,
                    winRate: 0,
                    otpWinRate: null,
                    otdWinRate: null,
                    isMirror: false,
                    matches: 0,
                    matchWinRate: null,
                    matchOtpWinRate: null,
                    matchOtdWinRate: null,
                });
                continue;
            }

            // row's overall win rate
            const rowTotalWins = row === sideA ? data.total.sideAWins : data.total.sideBWins;
            const wr = data.games > 0 ? rowTotalWins / data.games : 0;

            const matchRowTotalWins =
                row === sideA ? data.matchTotal.sideAWins : data.matchTotal.sideBWins;
            const mwr = data.matches > 0 ? matchRowTotalWins / data.matches : null;

            // Game-level OTP/OTD from the row's perspective.
            // data.otp = subset where sideA went first.
            // If row === sideA: row's "went first" bucket is data.otp; "went second" is data.otd.
            // If row === sideB: row's "went first" bucket is data.otd; "went second" is data.otp.
            const rowFirstBucket = row === sideA ? data.otp : data.otd;
            const rowSecondBucket = row === sideA ? data.otd : data.otp;
            const rowFirstGames =
                rowFirstBucket.sideAWins + rowFirstBucket.sideBWins + rowFirstBucket.draws;
            const rowSecondGames =
                rowSecondBucket.sideAWins + rowSecondBucket.sideBWins + rowSecondBucket.draws;
            const rowFirstWins =
                row === sideA ? rowFirstBucket.sideAWins : rowFirstBucket.sideBWins;
            const rowSecondWins =
                row === sideA ? rowSecondBucket.sideAWins : rowSecondBucket.sideBWins;
            const otpWinRate = rowFirstGames > 0 ? rowFirstWins / rowFirstGames : null;
            const otdWinRate = rowSecondGames > 0 ? rowSecondWins / rowSecondGames : null;

            // Match-level OTP/OTD — same derivation with the match buckets.
            const rowMatchFirstBucket = row === sideA ? data.matchOtp : data.matchOtd;
            const rowMatchSecondBucket = row === sideA ? data.matchOtd : data.matchOtp;
            const rowMatchFirstGames =
                rowMatchFirstBucket.sideAWins +
                rowMatchFirstBucket.sideBWins +
                rowMatchFirstBucket.draws;
            const rowMatchSecondGames =
                rowMatchSecondBucket.sideAWins +
                rowMatchSecondBucket.sideBWins +
                rowMatchSecondBucket.draws;
            const rowMatchFirstWins =
                row === sideA ? rowMatchFirstBucket.sideAWins : rowMatchFirstBucket.sideBWins;
            const rowMatchSecondWins =
                row === sideA ? rowMatchSecondBucket.sideAWins : rowMatchSecondBucket.sideBWins;
            const matchOtpWinRate =
                rowMatchFirstGames > 0 ? rowMatchFirstWins / rowMatchFirstGames : null;
            const matchOtdWinRate =
                rowMatchSecondGames > 0 ? rowMatchSecondWins / rowMatchSecondGames : null;

            cells.push({
                rowColor: row,
                colColor: col,
                games: data.games,
                winRate: wr,
                otpWinRate,
                otdWinRate,
                isMirror: false,
                matches: data.matches,
                matchWinRate: mwr,
                matchOtpWinRate,
                matchOtdWinRate,
            });
        }
    }

    return { colorPairs, cells };
}

// ---------------------------------------------------------------------------
// Bo3 check
// ---------------------------------------------------------------------------

/**
 * Returns true if the filtered context stats contain any non-trivial match-level data
 * (i.e., there are actual Bo3 matches recorded, not just Bo1 where match === game).
 */
export function hasGlobalBo3Data(
    contextStats: IOtpOtdContextStats[],
    filters: GlobalStatsFilters
): boolean {
    return contextStats
        .filter((e) => matchesFilter(e, filters))
        .some((e) => e.totalMatches > 0 && e.mode === "bestOfThree");
}

// ---------------------------------------------------------------------------
// Duration formatter
// ---------------------------------------------------------------------------

/**
 * Formats a duration in milliseconds to a human-readable string like "9m 12s".
 */
export function formatDuration(ms: number | null): string {
    if (ms == null) return "—";
    const totalSeconds = Math.round(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return `${seconds}s`;
    return `${minutes}m ${seconds}s`;
}

// ---------------------------------------------------------------------------
// Advantage label
// ---------------------------------------------------------------------------

/**
 * Returns a human-readable label describing the play/draw advantage,
 * or null if data is insufficient.
 */
export function advantageLabel(otpRate: number | null, otdRate: number | null): string | null {
    if (otpRate == null || otdRate == null) return null;
    const diffPp = Math.abs(otpRate - otdRate) * 100;
    if (diffPp < 1) return "Play/draw advantage is negligible.";
    const favoured = otpRate > otdRate ? "On the play" : "On the draw";
    return `${favoured} has a ${diffPp.toFixed(1)}pp advantage.`;
}
