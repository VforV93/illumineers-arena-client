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
    let safe = value.replace(/^[=+\-@\t\r]/, "'$&");
    // If the value contains commas, quotes, or newlines, wrap in double quotes and escape inner quotes
    if (/[,"\n\r]/.test(safe)) {
        safe = `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}

/**
 * Generates a CSV string from the provided stats data and triggers a browser download.
 */
export function exportStatsToCsv(data: CsvExportData): void {
    const lines: string[] = [];
    const safeName = csvSafe(data.deckName);

    // Header section
    lines.push(`Deck Stats Export — ${safeName}`);
    lines.push(`Exported at,${new Date().toISOString()}`);
    if (data.additionalDeckNames.length > 0) {
        lines.push(`Decks included,${csvSafe(data.deckName)},${data.additionalDeckNames.map(csvSafe).join(',')}`);
    } else {
        lines.push(`Deck,${csvSafe(data.deckName)}`);
    }
    lines.push("");

    // Deck lists — each deck's cards as a single comma-separated cell value
    const formatCardList = (cards: Array<{ name: string; count: number }>): string => {
        const list = cards.map((c) => `${c.name} ${c.count}`).join(', ');
        // Wrap in quotes since it contains commas
        return `"${list.replace(/"/g, '""')}"`;
    };

    lines.push(`Deck List — ${csvSafe(data.deckName)}`);
    lines.push(formatCardList(data.deckCards));
    lines.push("");

    for (let i = 0; i < data.additionalDeckNames.length; i++) {
        lines.push(`Deck List — ${csvSafe(data.additionalDeckNames[i])}`);
        const cards = data.additionalDeckCards[i] || [];
        lines.push(formatCardList(cards));
        lines.push("");
    }

    // Overall stats
    lines.push("Overall Stats");
    lines.push(",Total Games,Wins,Losses,Draws,Win Rate");
    lines.push(
        `Total,${totalGames(data.overall.total)},${data.overall.total.wins},${data.overall.total.losses},${data.overall.total.draws},${winRate(data.overall.total).toFixed(1)}%`
    );
    lines.push(
        `OTP,${totalGames(data.overall.otp)},${data.overall.otp.wins},${data.overall.otp.losses},${data.overall.otp.draws},${winRate(data.overall.otp).toFixed(1)}%`
    );
    lines.push(
        `OTD,${totalGames(data.overall.otd)},${data.overall.otd.wins},${data.overall.otd.losses},${data.overall.otd.draws},${winRate(data.overall.otd).toFixed(1)}%`
    );
    lines.push("");

    // Matchup table
    if (data.matchups.length > 0) {
        lines.push("Matchups");
        lines.push("Opponent Colors,Total Games,Wins,Losses,Draws,Win Rate,OTP Win Rate,OTD Win Rate");
        const sorted = [...data.matchups].sort((a, b) => totalGames(b.total) - totalGames(a.total));
        for (const matchup of sorted) {
            lines.push(
                [
                    matchup.opponentColors,
                    totalGames(matchup.total),
                    matchup.total.wins,
                    matchup.total.losses,
                    matchup.total.draws,
                    `${winRate(matchup.total).toFixed(1)}%`,
                    `${winRate(matchup.otp).toFixed(1)}%`,
                    `${winRate(matchup.otd).toFixed(1)}%`,
                ].join(",")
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
