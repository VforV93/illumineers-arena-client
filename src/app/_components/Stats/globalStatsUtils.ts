import type {
    IOtpOtdContextStats,
    IOtpOtdColorPairStats,
    IArchetypeMatchupStats,
    IGlobalOverviewStats,
    GlobalStatsFilters,
    IMatchupMatrixData,
    IMatrixCell,
} from "@/app/_hooks/data/globalStats.types";
import type { IColorMatchupRecord } from "@/app/_hooks/data/deckStats.types";

// ---------------------------------------------------------------------------
// Filter helpers
// ---------------------------------------------------------------------------

function matchesFilter(
    entry: { matchmakingType: string; format: string; mode: string; setId: string },
    filters: GlobalStatsFilters
): boolean {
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
        if (entry.matchmakingType) matchmakingTypes.add(entry.matchmakingType);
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

/**
 * Converts global color pair stats into IColorMatchupRecord[] for use with
 * the existing MatchupTable and RadarChartCard components.
 *
 * Groups by colorPair and sums across all matching context entries.
 */
export function colorPairStatsToMatchupRecords(
    entries: IOtpOtdColorPairStats[],
    filters: GlobalStatsFilters
): IColorMatchupRecord[] {
    const map = new Map<
        string,
        {
            totalGames: number;
            otpWins: number;
            otdWins: number;
            draws: number;
        }
    >();

    for (const e of entries) {
        if (!matchesFilter(e, filters)) continue;

        const existing = map.get(e.colorPair);
        if (existing) {
            existing.totalGames += e.totalGames;
            existing.otpWins += e.otpWins;
            existing.otdWins += e.otdWins;
            existing.draws += e.draws;
        } else {
            map.set(e.colorPair, {
                totalGames: e.totalGames,
                otpWins: e.otpWins,
                otdWins: e.otdWins,
                draws: e.draws,
            });
        }
    }

    const records: IColorMatchupRecord[] = [];
    for (const [colorPair, agg] of map.entries()) {
        const { totalGames, otpWins, otdWins, draws } = agg;
        const wins = otpWins + otdWins;
        const losses = totalGames - wins - draws;

        // OTP sub-record: otp games are those where this pair went first
        // We approximate: totalGames/2 went first, otpWins won from that half
        // losses in otp = (totalGames/2) - otpWins - (draws/2)
        // To avoid fractional games, we use a simpler representation:
        // otp.wins = otpWins, otp.losses = totalGames - otpWins - draws (approx), otp.draws = draws
        // For winRate: winRate = otp.wins / (otp.wins + otp.losses + otp.draws)
        // Better: We track otp win rate as otpWins/totalGames (since we don't know exact game split).
        // The IColorMatchupRecord requires IWinLossRecord which winRate() computes as wins/(w+l+d).
        // We model it so winRate(otp) == otpWins/totalGames:
        //   otp.wins = otpWins, otp.losses = totalGames - otpWins - 0, otp.draws = 0
        // This is the approximation specified in the task: winRate(otp) = otpWins/totalGames

        // Per-player perspective: otpWins + otdWins + draws + losses = totalGames
        // OTP% = otpWins / totalGames (fraction of all games won when going first)
        // OTD% = otdWins / totalGames (fraction of all games won when going second)
        // Total Win% = (otpWins + otdWins) / totalGames = OTP% + OTD%
        // We model otp/otd sub-records so winRate() = wins / (wins+losses+draws) = otpWins / totalGames
        records.push({
            opponentColors: colorPair,
            total: {
                wins,
                losses: losses < 0 ? 0 : losses,
                draws,
            },
            otp: {
                wins: otpWins,
                losses: totalGames - otpWins,
                draws: 0,
            },
            otd: {
                wins: otdWins,
                losses: totalGames - otdWins,
                draws: 0,
            },
        });
    }

    return records.sort((a, b) => {
        const ag = a.total.wins + a.total.losses + a.total.draws;
        const bg = b.total.wins + b.total.losses + b.total.draws;
        return bg - ag;
    });
}

/**
 * Same as colorPairStatsToMatchupRecords but uses MATCH-level fields
 * (totalMatches, matchOtpWins, matchOtdWins, matchDraws).
 */
export function colorPairStatsToMatchMatchupRecords(
    entries: IOtpOtdColorPairStats[],
    filters: GlobalStatsFilters
): IColorMatchupRecord[] {
    const map = new Map<
        string,
        {
            totalMatches: number;
            matchOtpWins: number;
            matchOtdWins: number;
            matchDraws: number;
        }
    >();

    for (const e of entries) {
        if (!matchesFilter(e, filters)) continue;

        const existing = map.get(e.colorPair);
        if (existing) {
            existing.totalMatches += e.totalMatches;
            existing.matchOtpWins += e.matchOtpWins;
            existing.matchOtdWins += e.matchOtdWins;
            existing.matchDraws += e.matchDraws;
        } else {
            map.set(e.colorPair, {
                totalMatches: e.totalMatches,
                matchOtpWins: e.matchOtpWins,
                matchOtdWins: e.matchOtdWins,
                matchDraws: e.matchDraws,
            });
        }
    }

    const records: IColorMatchupRecord[] = [];
    for (const [colorPair, agg] of map.entries()) {
        const { totalMatches, matchOtpWins, matchOtdWins, matchDraws } = agg;
        const wins = matchOtpWins + matchOtdWins;
        const losses = totalMatches - wins - matchDraws;

        // Same per-player perspective at match level
        records.push({
            opponentColors: colorPair,
            total: {
                wins,
                losses: losses < 0 ? 0 : losses,
                draws: matchDraws,
            },
            otp: {
                wins: matchOtpWins,
                losses: totalMatches - matchOtpWins,
                draws: 0,
            },
            otd: {
                wins: matchOtdWins,
                losses: totalMatches - matchOtdWins,
                draws: 0,
            },
        });
    }

    return records.sort((a, b) => {
        const ag = a.total.wins + a.total.losses + a.total.draws;
        const bg = b.total.wins + b.total.losses + b.total.draws;
        return bg - ag;
    });
}

// ---------------------------------------------------------------------------
// Archetype matchups → matrix
// ---------------------------------------------------------------------------

/**
 * Converts archetype matchup entries into a square matrix for the MatchupMatrix component.
 */
export function archetypeMatchupsToMatrix(
    entries: IArchetypeMatchupStats[],
    filters: GlobalStatsFilters
): IMatchupMatrixData {
    // Collect all color pairs present
    const colorPairSet = new Set<string>();
    const cellMap = new Map<
        string,
        {
            games: number;
            sideAWins: number;
            sideBWins: number;
            draws: number;
            matches: number;
            matchSideAWins: number;
            matchSideBWins: number;
            matchDraws: number;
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
            existing.sideAWins += e.sideAWins;
            existing.sideBWins += e.sideBWins;
            existing.draws += e.draws;
            existing.matches += e.totalMatches;
            existing.matchSideAWins += e.matchSideAWins;
            existing.matchSideBWins += e.matchSideBWins;
            existing.matchDraws += e.matchDraws;
        } else {
            cellMap.set(key, {
                games: e.games,
                sideAWins: e.sideAWins,
                sideBWins: e.sideBWins,
                draws: e.draws,
                matches: e.totalMatches,
                matchSideAWins: e.matchSideAWins,
                matchSideBWins: e.matchSideBWins,
                matchDraws: e.matchDraws,
            });
        }
    }

    const colorPairs = Array.from(colorPairSet).sort();
    const cells: IMatrixCell[] = [];

    for (const row of colorPairs) {
        for (const col of colorPairs) {
            if (row === col) {
                // Mirror match: show OTP win rate (sideA is alphabetically lower → goes first)
                const key = `${row}|||${col}`;
                const data = cellMap.get(key);
                if (data) {
                    const wr = data.games > 0 ? data.sideAWins / data.games : 0.5;
                    const mwr = data.matches > 0 ? data.matchSideAWins / data.matches : null;
                    cells.push({
                        rowColor: row,
                        colColor: col,
                        games: data.games,
                        winRate: wr,
                        otpWinRate: wr,
                        otdWinRate: null,
                        isMirror: true,
                        matches: data.matches,
                        matchWinRate: mwr,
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
                    });
                }
                continue;
            }

            // Non-mirror: find the right key (sideA is alphabetically lower)
            const sideA = row < col ? row : col;
            const sideB = row < col ? col : row;
            const key = `${sideA}|||${sideB}`;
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
                });
                continue;
            }

            // row's win rate vs col
            const rowWins = row === sideA ? data.sideAWins : data.sideBWins;
            const wr = data.games > 0 ? rowWins / data.games : 0;
            const rowMatchWins = row === sideA ? data.matchSideAWins : data.matchSideBWins;
            const mwr = data.matches > 0 ? rowMatchWins / data.matches : null;

            cells.push({
                rowColor: row,
                colColor: col,
                games: data.games,
                winRate: wr,
                otpWinRate: null,  // we don't have per-cell OTP data in archetype matchups
                otdWinRate: null,
                isMirror: false,
                matches: data.matches,
                matchWinRate: mwr,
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
