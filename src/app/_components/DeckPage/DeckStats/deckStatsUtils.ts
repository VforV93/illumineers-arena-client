import type {
    IDeckStatsEntity,
    IStatBlock,
    IColorMatchupRecord,
    IWinLossRecord,
    IStatBreakdown,
    IRecentGameResult,
    AvailableFilters,
    StatsFilters,
    CsvExportData,
} from "@/app/_hooks/data/deckStats.types";

export type { AvailableFilters, StatsFilters };
export type { BreakdownFilters, CsvExportData } from "@/app/_hooks/data/deckStats.types";

/**
 * Extracts unique filter values from all breakdowns across the provided stats entities.
 */
export function getAvailableFilters(stats: IDeckStatsEntity[]): AvailableFilters {
    const setIds = new Set<string>();
    const matchmakingTypes = new Set<string>();
    const formats = new Set<string>();
    const modes = new Set<string>();

    for (const entity of stats) {
        for (const breakdown of entity.breakdowns) {
            if (breakdown.setId) setIds.add(breakdown.setId);
            if (breakdown.matchmakingType) matchmakingTypes.add(breakdown.matchmakingType);
            if (breakdown.format) formats.add(breakdown.format);
            if (breakdown.mode) modes.add(breakdown.mode);
        }
    }

    return {
        setIds: Array.from(setIds).sort(),
        matchmakingTypes: Array.from(matchmakingTypes).sort(),
        formats: Array.from(formats).sort(),
        modes: Array.from(modes).sort(),
    };
}

/**
 * Returns all breakdowns from the provided stats entities that match the given filters.
 * An undefined/empty filter value means "all values".
 */
export function filterBreakdowns(
    stats: IDeckStatsEntity[],
    filters: StatsFilters
): IStatBreakdown[] {
    const result: IStatBreakdown[] = [];

    for (const entity of stats) {
        for (const breakdown of entity.breakdowns) {
            if (filters.setId && filters.setId !== "all" && breakdown.setId !== filters.setId) continue;
            if (filters.matchmakingType && filters.matchmakingType !== "all" && breakdown.matchmakingType !== filters.matchmakingType) continue;
            if (filters.format && filters.format !== "all" && breakdown.format !== filters.format) continue;
            if (filters.mode && filters.mode !== "all" && breakdown.mode !== filters.mode) continue;
            result.push(breakdown);
        }
    }

    return result;
}

/**
 * Sums wins/losses/draws across multiple IWinLossRecord values.
 */
export function sumRecords(records: IWinLossRecord[]): IWinLossRecord {
    return records.reduce(
        (acc, r) => ({
            wins: acc.wins + r.wins,
            losses: acc.losses + r.losses,
            draws: acc.draws + r.draws,
        }),
        { wins: 0, losses: 0, draws: 0 }
    );
}

/**
 * Aggregates multiple IStatBlock values into one by summing all sub-records.
 */
export function aggregateStatBlocks(blocks: IStatBlock[]): IStatBlock {
    return {
        total: sumRecords(blocks.map((b) => b.total)),
        otp: sumRecords(blocks.map((b) => b.otp)),
        otd: sumRecords(blocks.map((b) => b.otd)),
    };
}

// ---- By-turn helpers ----

function createEmptyStatBlock(): IStatBlock {
    return {
        total: { wins: 0, losses: 0, draws: 0 },
        otp: { wins: 0, losses: 0, draws: 0 },
        otd: { wins: 0, losses: 0, draws: 0 },
    };
}

function addStatBlock(acc: IStatBlock, src: IStatBlock): void {
    acc.total.wins += src.total.wins;
    acc.total.losses += src.total.losses;
    acc.total.draws += src.total.draws;
    acc.otp.wins += src.otp.wins;
    acc.otp.losses += src.otp.losses;
    acc.otp.draws += src.otp.draws;
    acc.otd.wins += src.otd.wins;
    acc.otd.losses += src.otd.losses;
    acc.otd.draws += src.otd.draws;
}

/**
 * True when merged per-turn buckets exist (game-level by-turn tracking is available).
 * Legacy stats may have flat `stats` but an empty `byTurn` map.
 */
export function hasPerTurnBreakdown(byTurn: Record<number, IStatBlock>): boolean {
    return Object.keys(byTurn).length > 0;
}

/**
 * Aggregates stats from a byTurn map for all turns >= minTurn.
 */
export function aggregateFromMinTurn(
    byTurn: Record<number, IStatBlock>,
    minTurn: number
): IStatBlock {
    const acc = createEmptyStatBlock();
    for (const [turnStr, block] of Object.entries(byTurn)) {
        if (Number(turnStr) >= minTurn) {
            addStatBlock(acc, block);
        }
    }
    return acc;
}

/**
 * Overall game stats for the KPI strip and charts, honoring `minTurn` when per-turn
 * buckets exist. When `minTurn > 1` but `mergedByTurn` is empty (legacy payloads),
 * returns flat totals from `breakdowns` so the UI does not show all zeros.
 */
export function aggregateStatsWithMinTurn(
    breakdowns: IStatBreakdown[],
    mergedByTurn: Record<number, IStatBlock>,
    minTurn: number
): IStatBlock {
    const flat = aggregateStatBlocks(breakdowns.map((b) => b.stats));
    if (minTurn <= 1 || !hasPerTurnBreakdown(mergedByTurn)) {
        return flat;
    }
    return aggregateFromMinTurn(mergedByTurn, minTurn);
}

/**
 * Returns the highest turn key present in a byTurn map.
 * Returns 1 when the map is empty (safe default for slider max).
 */
export function getMaxTurnFromByTurn(
    byTurn: Record<number, IStatBlock>
): number {
    const turns = Object.keys(byTurn).map(Number);
    return turns.length > 0 ? Math.max(...turns) : 1;
}

/**
 * Merges multiple byTurn maps (one per breakdown) into a single map,
 * summing stat blocks for matching turn keys.
 */
export function mergeByTurnMaps(
    maps: Array<Record<number, IStatBlock>>
): Record<number, IStatBlock> {
    const result: Record<number, IStatBlock> = {};
    for (const map of maps) {
        for (const [turnStr, block] of Object.entries(map)) {
            const turn = Number(turnStr);
            if (!result[turn]) {
                result[turn] = createEmptyStatBlock();
            }
            addStatBlock(result[turn], block);
        }
    }
    return result;
}

/**
 * Merges matchup arrays from multiple breakdowns by summing per opponentColors key.
 */
export function aggregateMatchups(matchupGroups: IColorMatchupRecord[][]): IColorMatchupRecord[] {
    const map = new Map<string, IColorMatchupRecord>();

    for (const group of matchupGroups) {
        for (const matchup of group) {
            const existing = map.get(matchup.opponentColors);
            if (existing) {
                existing.total = sumRecords([existing.total, matchup.total]);
                existing.otp = sumRecords([existing.otp, matchup.otp]);
                existing.otd = sumRecords([existing.otd, matchup.otd]);
            } else {
                map.set(matchup.opponentColors, {
                    opponentColors: matchup.opponentColors,
                    total: { ...matchup.total },
                    otp: { ...matchup.otp },
                    otd: { ...matchup.otd },
                });
            }
        }
    }

    return Array.from(map.values());
}

/**
 * Calculates the win rate as a percentage (0–100). Returns 0 if no games played.
 */
export function winRate(record: IWinLossRecord): number {
    const total = record.wins + record.losses + record.draws;
    if (total === 0) return 0;
    return (record.wins / total) * 100;
}

/**
 * Returns the total number of games in the record.
 */
export function totalGames(record: IWinLossRecord): number {
    return record.wins + record.losses + record.draws;
}

/** Escapes a string value for safe CSV cell output (handles commas, quotes, formula injection). */
function csvSafe(value: string): string {
    // Strip leading formula characters to prevent CSV formula injection
    let safe = value.replace(/^[=+\-@\t\r]+/, '');
    // If the value contains commas, quotes, or newlines, wrap in double quotes and escape inner quotes
    if (/[,"\n\r]/.test(safe)) {
        safe = `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}

/**
 * Formats one CSV cell: finite numbers as plain literals; strings escaped via the same rules as `csvSafe`.
 * Use `formatCsvRow` for full rows so user-derived and numeric fields share one path.
 */
export function formatCsvCell(value: string | number): string {
    if (typeof value === "number") {
        return Number.isFinite(value) ? String(value) : "";
    }
    return csvSafe(value);
}

/** Joins cells into one CSV line (every value runs through `formatCsvCell`). */
export function formatCsvRow(cells: Array<string | number>): string {
    return cells.map(formatCsvCell).join(",");
}

/**
 * Wraps a free-form label string as a single quoted CSV cell so that commas or
 * quotes inside the label do not produce extra columns.
 */
function csvLabelRow(label: string): string {
    return `"${label.replace(/"/g, '""')}"`;
}

/**
 * Generates a CSV string from the provided stats data and triggers a browser download.
 */
export function exportStatsToCsv(data: CsvExportData): void {
    const lines: string[] = [];

    // Header section
    lines.push(csvLabelRow(`Deck Stats Export — ${data.deckName}`));
    lines.push(formatCsvRow(["Exported at", new Date().toISOString()]));
    if (data.additionalDeckNames.length > 0) {
        lines.push(formatCsvRow(["Decks included", data.deckName, ...data.additionalDeckNames]));
    } else {
        lines.push(formatCsvRow(["Deck", data.deckName]));
    }
    lines.push("");

    // Deck lists — each deck's cards as one logical cell (commas / quotes / formula chars handled)
    const formatCardList = (cards: Array<{ name: string; count: number }>): string =>
        formatCsvCell(cards.map((c) => `${c.name} ${c.count}`).join(", "));

    lines.push(csvLabelRow(`Deck List — ${data.deckName}`));
    lines.push(formatCardList(data.deckCards));
    lines.push("");

    for (let i = 0; i < data.additionalDeckNames.length; i++) {
        lines.push(csvLabelRow(`Deck List — ${data.additionalDeckNames[i]}`));
        const cards = data.additionalDeckCards[i] || [];
        lines.push(formatCardList(cards));
        lines.push("");
    }

    // Overall stats
    lines.push("Overall Stats");
    lines.push(",Total Games,Wins,Losses,Draws,Win Rate");
    lines.push(
        formatCsvRow([
            "Total",
            totalGames(data.overall.total),
            data.overall.total.wins,
            data.overall.total.losses,
            data.overall.total.draws,
            `${winRate(data.overall.total).toFixed(1)}%`,
        ])
    );
    lines.push(
        formatCsvRow([
            "OTP",
            totalGames(data.overall.otp),
            data.overall.otp.wins,
            data.overall.otp.losses,
            data.overall.otp.draws,
            `${winRate(data.overall.otp).toFixed(1)}%`,
        ])
    );
    lines.push(
        formatCsvRow([
            "OTD",
            totalGames(data.overall.otd),
            data.overall.otd.wins,
            data.overall.otd.losses,
            data.overall.otd.draws,
            `${winRate(data.overall.otd).toFixed(1)}%`,
        ])
    );
    lines.push("");

    // Matchup table
    if (data.matchups.length > 0) {
        lines.push("Matchups");
        lines.push("Opponent Colors,Total Games,Wins,Losses,Draws,Win Rate,OTP Win Rate,OTD Win Rate");
        const sorted = [...data.matchups].sort((a, b) => totalGames(b.total) - totalGames(a.total));
        for (const matchup of sorted) {
            lines.push(
                formatCsvRow([
                    matchup.opponentColors,
                    totalGames(matchup.total),
                    matchup.total.wins,
                    matchup.total.losses,
                    matchup.total.draws,
                    `${winRate(matchup.total).toFixed(1)}%`,
                    `${winRate(matchup.otp).toFixed(1)}%`,
                    `${winRate(matchup.otd).toFixed(1)}%`,
                ])
            );
        }
    }

    // Bo3 match-level stats
    if (data.bo3Overall) {
        lines.push("");
        lines.push("Match Stats (Bo3 Sets)");
        lines.push(",Total Matches,Wins,Losses,Draws,Win Rate");
        lines.push(
            formatCsvRow([
                "Total",
                totalGames(data.bo3Overall.total),
                data.bo3Overall.total.wins,
                data.bo3Overall.total.losses,
                data.bo3Overall.total.draws,
                `${winRate(data.bo3Overall.total).toFixed(1)}%`,
            ])
        );
        lines.push(
            formatCsvRow([
                "OTP",
                totalGames(data.bo3Overall.otp),
                data.bo3Overall.otp.wins,
                data.bo3Overall.otp.losses,
                data.bo3Overall.otp.draws,
                `${winRate(data.bo3Overall.otp).toFixed(1)}%`,
            ])
        );
        lines.push(
            formatCsvRow([
                "OTD",
                totalGames(data.bo3Overall.otd),
                data.bo3Overall.otd.wins,
                data.bo3Overall.otd.losses,
                data.bo3Overall.otd.draws,
                `${winRate(data.bo3Overall.otd).toFixed(1)}%`,
            ])
        );
    }

    if (data.bo3Matchups && data.bo3Matchups.length > 0) {
        lines.push("");
        lines.push("Match Matchups (Bo3)");
        lines.push("Opponent Colors,Total Matches,Wins,Losses,Draws,Win Rate,OTP Win Rate,OTD Win Rate");
        const sortedMatch = [...data.bo3Matchups].sort((a, b) => totalGames(b.total) - totalGames(a.total));
        for (const matchup of sortedMatch) {
            lines.push(
                formatCsvRow([
                    matchup.opponentColors,
                    totalGames(matchup.total),
                    matchup.total.wins,
                    matchup.total.losses,
                    matchup.total.draws,
                    `${winRate(matchup.total).toFixed(1)}%`,
                    `${winRate(matchup.otp).toFixed(1)}%`,
                    `${winRate(matchup.otd).toFixed(1)}%`,
                ])
            );
        }
    }

    const csvContent = lines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const allNames = [data.deckName, ...data.additionalDeckNames];
    const nameSlug = allNames.map((n) => n.replace(/[^a-z0-9]+/gi, '-').toLowerCase()).join('+');
    const truncatedSlug = nameSlug.length > 80 ? nameSlug.slice(0, 80) + '-etc' : nameSlug;
    link.download = `deck-stats-${truncatedSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Aggregates Bo3 match-level stat blocks from filtered breakdowns.
 * Returns undefined if no Bo3 data exists.
 */
export function aggregateBo3StatBlocks(breakdowns: IStatBreakdown[]): IStatBlock | undefined {
    const blocks = breakdowns
        .map((b) => b.matchStats)
        .filter((s): s is IStatBlock => s != null);
    if (blocks.length === 0) return undefined;
    return {
        total: sumRecords(blocks.map((b) => b.total)),
        otp: sumRecords(blocks.map((b) => b.otp)),
        otd: sumRecords(blocks.map((b) => b.otd)),
    };
}

/**
 * Aggregates Bo3 match-level matchup arrays.
 * Returns undefined if no Bo3 matchup data exists.
 */
export function aggregateBo3Matchups(breakdowns: IStatBreakdown[]): IColorMatchupRecord[] | undefined {
    const groups = breakdowns
        .map((b) => b.matchMatchups)
        .filter((m): m is IColorMatchupRecord[] => m != null && m.length > 0);
    if (groups.length === 0) return undefined;
    return aggregateMatchups(groups);
}

/**
 * Aggregates Bo3 win streaks from breakdowns.
 */
export function aggregateBo3Streaks(
    breakdowns: IStatBreakdown[]
): { currentBo3WinStreak: number; longestBo3WinStreak: number } | undefined {
    const withData = breakdowns.filter((b) => b.currentMatchWinStreak != null || b.longestMatchWinStreak != null);
    if (withData.length === 0) return undefined;
    let current = 0;
    let longest = 0;
    for (const b of withData) {
        if ((b.currentMatchWinStreak ?? 0) > current) current = b.currentMatchWinStreak ?? 0;
        if ((b.longestMatchWinStreak ?? 0) > longest) longest = b.longestMatchWinStreak ?? 0;
    }
    return { currentBo3WinStreak: current, longestBo3WinStreak: longest };
}

/**
 * Checks if any breakdown has Bo3 match-level data.
 */
export function hasBo3Data(breakdowns: IStatBreakdown[]): boolean {
    return breakdowns.some((b) => b.matchStats != null && totalGames(b.matchStats.total) > 0);
}

/**
 * Aggregates streak info across breakdowns — takes the max of longest and the max of current.
 */
export function aggregateStreaks(
    breakdowns: IStatBreakdown[]
): { currentWinStreak: number; longestWinStreak: number } {
    let currentWinStreak = 0;
    let longestWinStreak = 0;
    for (const b of breakdowns) {
        if (b.currentWinStreak > currentWinStreak) currentWinStreak = b.currentWinStreak;
        if (b.longestWinStreak > longestWinStreak) longestWinStreak = b.longestWinStreak;
    }
    return { currentWinStreak, longestWinStreak };
}

/**
 * Filters recent results from multiple stats entities that match the given filters,
 * sorted newest first.
 */
export function filterRecentResults(
    statsArr: IDeckStatsEntity[],
    filters: StatsFilters
): IRecentGameResult[] {
    const results: IRecentGameResult[] = [];

    for (const entity of statsArr) {
        for (const r of entity.recentResults) {
            if (filters.setId && filters.setId !== "all" && r.setId !== filters.setId) continue;
            if (filters.matchmakingType && filters.matchmakingType !== "all" && r.matchmakingType !== filters.matchmakingType) continue;
            if (filters.format && filters.format !== "all" && r.format !== filters.format) continue;
            if (filters.mode && filters.mode !== "all" && r.mode !== filters.mode) continue;
            results.push(r);
        }
    }

    return results.sort(
        (a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()
    );
}
