'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/app/_components/ui/card';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { Download } from 'lucide-react';
import { useDeckStatsQuery, useDeckStatsBatchQuery, useDeckStatIdsQuery } from '@/app/_hooks/queries';
import type { IDeckStatsEntity } from '@/app/_hooks/data/deckStats.types';
import { InkColorIcons } from './InkColorIcons';
import {
    getAvailableFilters,
    filterBreakdowns,
    filterRecentResults,
    aggregateStatBlocks,
    aggregateMatchups,
    aggregateStreaks,
    exportStatsToCsv,
    totalGames,
} from './deckStatsUtils';
import { OverallStatsCards } from './OverallStatsCards';
import { WinLossDonut } from './WinLossDonut';
import { OtpOtdBarChart } from './OtpOtdBarChart';
import { MatchupRadarChart } from './MatchupRadarChart';
import type { RadarViewMode } from './MatchupRadarChart';
import { RecentResultsStrip } from './RecentResultsStrip';
import { MatchupTable } from './MatchupTable';

interface DeckStatsTabProps {
    deckId: string;
    deckName: string;
    /** Cards in the primary deck, for CSV export. */
    deckCards: Array<{ name: string; count: number }>;
    /** Lightweight list of other user decks for multi-deck aggregation picker. */
    userDecks: Array<{ id: string; name: string; inkColors: string[]; cards: Array<{ name: string; count: number }> }>;
}

const ALL_VALUE = '__all__';

export const DeckStatsTab: React.FC<DeckStatsTabProps> = ({ deckId, deckName, deckCards, userDecks }) => {
    // Primary deck stats
    const { data: primaryStats, isLoading } = useDeckStatsQuery(deckId);

    // Multi-deck aggregation
    const [additionalDeckIds, setAdditionalDeckIds] = useState<string[]>([]);
    const [deckPickerValue, setDeckPickerValue] = useState<string>('');
    const { data: batchStats } = useDeckStatsBatchQuery(additionalDeckIds);

    // Stat IDs for filtering available decks
    const { data: deckIdsWithStats = [] } = useDeckStatIdsQuery();
    const deckIdsWithStatsSet = useMemo(() => new Set(deckIdsWithStats), [deckIdsWithStats]);

    // Combine all stats entities
    const allStats: IDeckStatsEntity[] = useMemo(() => {
        const arr: IDeckStatsEntity[] = [];
        if (primaryStats) arr.push(primaryStats);
        if (batchStats) arr.push(...batchStats);
        return arr;
    }, [primaryStats, batchStats]);

    // Filter state
    const [setIdFilter, setSetIdFilter] = useState<string>(ALL_VALUE);
    const [matchmakingFilter, setMatchmakingFilter] = useState<string>(ALL_VALUE);
    const [formatFilter, setFormatFilter] = useState<string>(ALL_VALUE);
    const [modeFilter, setModeFilter] = useState<string>(ALL_VALUE);

    // Available filter options
    const filterOptions = useMemo(() => getAvailableFilters(allStats), [allStats]);

    // Build active filters
    const activeFilters = useMemo(() => ({
        setId: setIdFilter !== ALL_VALUE ? setIdFilter : undefined,
        matchmakingType: matchmakingFilter !== ALL_VALUE ? matchmakingFilter : undefined,
        format: formatFilter !== ALL_VALUE ? formatFilter : undefined,
        mode: modeFilter !== ALL_VALUE ? modeFilter : undefined,
    }), [setIdFilter, matchmakingFilter, formatFilter, modeFilter]);

    // Filtered data
    const filteredBreakdowns = useMemo(() => filterBreakdowns(allStats, activeFilters), [allStats, activeFilters]);
    const filteredRecentResults = useMemo(() => filterRecentResults(allStats, activeFilters), [allStats, activeFilters]);
    const aggregatedStats = useMemo(() => aggregateStatBlocks(filteredBreakdowns.map((b) => b.stats)), [filteredBreakdowns]);
    const aggregatedMatchups = useMemo(() => aggregateMatchups(filteredBreakdowns.map((b) => b.matchups)), [filteredBreakdowns]);
    const streaks = useMemo(() => aggregateStreaks(filteredBreakdowns), [filteredBreakdowns]);

    // Radar chart series: when multiple decks are selected, show per-deck overlays
    const radarSeries = useMemo(() => {
        if (allStats.length <= 1) {
            // Single deck — one series
            return [{ label: deckName, matchups: aggregatedMatchups }];
        }
        // Multi-deck: build one series per deck from its own filtered breakdowns
        return allStats.map((s) => {
            const deckBreakdowns = filterBreakdowns([s], activeFilters);
            const deckMatchups = aggregateMatchups(deckBreakdowns.map((b) => b.matchups));
            const name = s.deckId === deckId
                ? deckName
                : userDecks.find((d) => d.id === s.deckId)?.name ?? s.deckId;
            return { label: name, matchups: deckMatchups };
        });
    }, [allStats, activeFilters, deckId, deckName, userDecks, aggregatedMatchups]);

    // Aggregated radar checkbox state
    const [showAggregatedRadar, setShowAggregatedRadar] = useState(false);
    // Radar view modes: can select one or more of total, otp, otd
    const [radarViewModes, setRadarViewModes] = useState<Set<RadarViewMode>>(new Set(['total']));

    const handleToggleRadarMode = (mode: RadarViewMode) => {
        setRadarViewModes((prev) => {
            const next = new Set(prev);
            if (next.has(mode)) {
                // Don't allow deselecting the last one
                if (next.size > 1) next.delete(mode);
            } else {
                next.add(mode);
            }
            return next;
        });
    };
    // Radar min games slider
    const [radarMinGames, setRadarMinGames] = useState(1);

    const maxMatchupGames = useMemo(() => {
        let max = 1;
        for (const m of aggregatedMatchups) {
            const g = totalGames(m.total);
            if (g > max) max = g;
        }
        return max;
    }, [aggregatedMatchups]);

    const sortedRadarModes = useMemo(() => {
        const order: Record<RadarViewMode, number> = { total: 0, otp: 1, otd: 2 };
        return Array.from(radarViewModes).sort((a, b) => order[a] - order[b]);
    }, [radarViewModes]);

    // Available decks for multi-select (exclude primary, only those with stats)
    const selectableDecks = useMemo(
        () => userDecks.filter((d) => d.id !== deckId && deckIdsWithStatsSet.has(d.id)),
        [userDecks, deckId, deckIdsWithStatsSet]
    );

    const handleExportCsv = () => {
        const additionalNames = additionalDeckIds
            .map((id) => userDecks.find((d) => d.id === id)?.name ?? id);
        const additionalCards = additionalDeckIds
            .map((id) => userDecks.find((d) => d.id === id)?.cards ?? []);
        exportStatsToCsv({
            deckName,
            deckCards,
            additionalDeckNames: additionalNames,
            additionalDeckCards: additionalCards,
            overall: aggregatedStats,
            matchups: aggregatedMatchups,
            filters: activeFilters,
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-16">
                <p className="text-muted-foreground">Loading statistics...</p>
            </div>
        );
    }

    if (!primaryStats) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
                <p className="text-muted-foreground text-lg">No stats yet</p>
                <p className="text-muted-foreground text-sm">Play some games with this deck to see your statistics!</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Filter row */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-3 items-end">
                        <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Set</span>
                            <AppSelect
                                value={setIdFilter}
                                onValueChange={setSetIdFilter}
                                options={[
                                    { value: ALL_VALUE, label: 'All Sets' },
                                    ...filterOptions.setIds.map((s) => ({ value: s, label: s })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Queue</span>
                            <AppSelect
                                value={matchmakingFilter}
                                onValueChange={setMatchmakingFilter}
                                options={[
                                    { value: ALL_VALUE, label: 'All Queues' },
                                    ...filterOptions.matchmakingTypes.map((m) => ({ value: m, label: m })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Format</span>
                            <AppSelect
                                value={formatFilter}
                                onValueChange={setFormatFilter}
                                options={[
                                    { value: ALL_VALUE, label: 'All Formats' },
                                    ...filterOptions.formats.map((f) => ({ value: f, label: f })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Mode</span>
                            <AppSelect
                                value={modeFilter}
                                onValueChange={setModeFilter}
                                options={[
                                    { value: ALL_VALUE, label: 'All Modes' },
                                    ...filterOptions.modes.map((m) => ({ value: m, label: m })),
                                ]}
                            />
                        </div>
                        <AppButton variant="secondary" size="sm" onClick={handleExportCsv}>
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </AppButton>
                    </div>
                </CardContent>
            </Card>

            {/* Multi-deck aggregation */}
            {selectableDecks.length > 0 && (
                <Card>
                    <CardHeader className="pb-2">
                        <h4 className="text-sm font-semibold text-foreground">
                            Compare with other decks
                        </h4>
                        <p className="text-xs text-muted-foreground">
                            Select decks to aggregate their stats into the same visualization
                        </p>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        {/* Dropdown + Add button */}
                        <div className="flex gap-2 items-end mb-3">
                            <div className="flex-1">
                                <AppSelect
                                    value={deckPickerValue}
                                    onValueChange={setDeckPickerValue}
                                    placeholder="Choose a deck..."
                                    options={selectableDecks
                                        .filter((d) => !additionalDeckIds.includes(d.id))
                                        .map((d) => ({
                                            value: d.id,
                                            label: d.name,
                                        }))}
                                />
                            </div>
                            <AppButton
                                size="sm"
                                onClick={() => {
                                    if (deckPickerValue && deckPickerValue !== '') {
                                        setAdditionalDeckIds((prev) => [...prev, deckPickerValue]);
                                        setDeckPickerValue('');
                                    }
                                }}
                                disabled={!deckPickerValue || deckPickerValue === ''}
                            >
                                Add
                            </AppButton>
                        </div>

                        {/* Selected decks as removable chips */}
                        {additionalDeckIds.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {additionalDeckIds.map((addedId) => {
                                    const deckInfo = userDecks.find((d) => d.id === addedId);
                                    if (!deckInfo) return null;
                                    return (
                                        <div
                                            key={addedId}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-sm"
                                        >
                                            <InkColorIcons
                                                colors={deckInfo.inkColors.join('/')}
                                                className="flex items-center -space-x-1"
                                            />
                                            <span className="text-foreground">{deckInfo.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => setAdditionalDeckIds((prev) => prev.filter((id) => id !== addedId))}
                                                className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                                                title="Remove"
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* KPI cards */}
            <OverallStatsCards overall={aggregatedStats} currentWinStreak={streaks.currentWinStreak} longestWinStreak={streaks.longestWinStreak} />

            {/* Charts row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <h4 className="text-sm font-semibold text-foreground">Win / Loss / Draw</h4>
                    </CardHeader>
                    <CardContent>
                        <WinLossDonut record={aggregatedStats.total} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <h4 className="text-sm font-semibold text-foreground">OTP vs OTD</h4>
                    </CardHeader>
                    <CardContent>
                        <OtpOtdBarChart stats={aggregatedStats} />
                    </CardContent>
                </Card>
            </div>

            {/* Radar chart */}
            <Card>
                <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h4 className="text-sm font-semibold text-foreground">Matchup Win Rates by Opponent Colors</h4>
                            <p className="text-xs text-muted-foreground">Win % against each color combination</p>
                        </div>
                        <div className="flex items-center gap-3">
                            {/* Total / OTP / OTD multi-toggle */}
                            <div className="flex items-center rounded-md border border-border overflow-hidden text-xs">
                                {(['total', 'otp', 'otd'] as RadarViewMode[]).map((mode) => (
                                    <button
                                        key={mode}
                                        type="button"
                                        onClick={() => handleToggleRadarMode(mode)}
                                        className={`px-3 py-1 transition-colors ${
                                            radarViewModes.has(mode)
                                                ? 'bg-primary text-primary-foreground'
                                                : 'text-muted-foreground hover:bg-muted/60'
                                        }`}
                                    >
                                        {mode === 'total' ? 'Total' : mode.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                            {additionalDeckIds.length > 0 && (
                                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showAggregatedRadar}
                                        onChange={(e) => setShowAggregatedRadar(e.target.checked)}
                                        className="rounded border-border"
                                    />
                                    Show aggregated
                                </label>
                            )}
                        </div>
                    </div>
                    {/* Min games filter slider */}
                    {aggregatedMatchups.length > 0 && (
                        <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-muted-foreground whitespace-nowrap">Min games:</span>
                            <input
                                type="range"
                                min={1}
                                max={maxMatchupGames}
                                value={radarMinGames}
                                onChange={(e) => setRadarMinGames(Number(e.target.value))}
                                className="flex-1 h-1.5 accent-primary"
                            />
                            <span className="text-xs font-medium text-foreground min-w-[24px] text-right">{radarMinGames}</span>
                        </div>
                    )}
                </CardHeader>
                <CardContent>
                    {sortedRadarModes.length === 1 ? (
                        <MatchupRadarChart
                            series={radarSeries}
                            showAggregated={showAggregatedRadar}
                            aggregatedMatchups={aggregatedMatchups}
                            viewMode={sortedRadarModes[0]}
                            minGames={radarMinGames}
                        />
                    ) : (
                        <div className={`grid gap-4 ${sortedRadarModes.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
                            {sortedRadarModes.map((mode) => (
                                <div key={mode} className="flex flex-col items-center gap-1">
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        {mode === 'total' ? 'Total' : mode.toUpperCase()}
                                    </span>
                                    <MatchupRadarChart
                                        series={radarSeries}
                                        showAggregated={showAggregatedRadar}
                                        aggregatedMatchups={aggregatedMatchups}
                                        viewMode={mode}
                                        minGames={radarMinGames}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Matchup table */}
            <Card>
                <CardHeader className="pb-2">
                    <h4 className="text-sm font-semibold text-foreground">Matchup Details</h4>
                </CardHeader>
                <CardContent>
                    <MatchupTable matchups={aggregatedMatchups} />
                </CardContent>
            </Card>

            {/* Recent results — at the bottom */}
            <Card>
                <CardHeader className="pb-2">
                    <h4 className="text-sm font-semibold text-foreground">Recent Results</h4>
                </CardHeader>
                <CardContent>
                    <RecentResultsStrip results={filteredRecentResults} max={30} />
                </CardContent>
            </Card>
        </div>
    );
};
