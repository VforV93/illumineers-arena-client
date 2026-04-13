'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/app/_components/ui/card';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/app/_components/ui/select';
import { FormatSelect } from '@/app/_components/ui/FormatSelect';
import { ModeLabels } from '@/app/_constants/constants';
import { Download } from 'lucide-react';
import { useDeckStatsQuery, useDeckStatsBatchQuery, useDeckStatIdsQuery } from '@/app/_hooks/queries';
import { useLorcanaSetsQuery } from '@/app/_hooks/queries/useLorcanaSetsQuery';
import type { IDeckStatsEntity } from '@/app/_hooks/data/deckStats.types';
import { InkColorIcons } from './InkColorIcons';
import {
    getAvailableFilters,
    filterBreakdowns,
    filterRecentResults,
    aggregateMatchups,
    aggregateStreaks,
    aggregateBo3StatBlocks,
    aggregateBo3Matchups,
    aggregateBo3Streaks,
    hasBo3Data,
    exportStatsToCsv,
    aggregateStatsWithMinTurn,
    getMaxTurnFromByTurn,
    mergeByTurnMaps,
    hasPerTurnBreakdown,
    totalGames,
} from './deckStatsUtils';
import { OverallStatsCards } from './OverallStatsCards';
import { WinLossDonut } from './WinLossDonut';
import { OtpOtdBarChart } from './OtpOtdBarChart';
import type { RadarViewMode } from './MatchupRadarChart';
import { RadarChartCard } from './RadarChartCard';
import { useRadarControls } from './useRadarControls';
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
    const [minTurn, setMinTurn] = useState<number>(1);

    // Available filter options
    const filterOptions = useMemo(() => getAvailableFilters(allStats), [allStats]);

    // Set name lookup (id → human-readable name), matches GlobalStatsPage approach
    const { data: lorcanaSets } = useLorcanaSetsQuery();
    const setNameMap = useMemo(
        () => Object.fromEntries((lorcanaSets ?? []).map((s: { id: string; setName: string }) => [s.id, s.setName])),
        [lorcanaSets]
    );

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

    // Merged byTurn map across all filtered breakdowns
    const mergedByTurn = useMemo(
        () => mergeByTurnMaps(filteredBreakdowns.map((b) => b.byTurn)),
        [filteredBreakdowns]
    );
    const maxTurn = useMemo(() => getMaxTurnFromByTurn(mergedByTurn), [mergedByTurn]);
    const perTurnStatsAvailable = useMemo(() => hasPerTurnBreakdown(mergedByTurn), [mergedByTurn]);

    // Avoid a stuck minTurn > 1 when filters change to a slice with no per-turn data.
    useEffect(() => {
        if (!perTurnStatsAvailable && minTurn > 1) {
            setMinTurn(1);
        }
    }, [perTurnStatsAvailable, minTurn]);

    const aggregatedStats = useMemo(
        () => aggregateStatsWithMinTurn(filteredBreakdowns, mergedByTurn, minTurn),
        [filteredBreakdowns, mergedByTurn, minTurn]
    );

    const aggregatedMatchups = useMemo(() => aggregateMatchups(filteredBreakdowns.map((b) => b.matchups)), [filteredBreakdowns]);
    const streaks = useMemo(() => aggregateStreaks(filteredBreakdowns), [filteredBreakdowns]);

    // Streaks only make sense when all 4 filters are specifically selected (single breakdown context)
    const allFiltersSet = setIdFilter !== ALL_VALUE && matchmakingFilter !== ALL_VALUE && formatFilter !== ALL_VALUE && modeFilter !== ALL_VALUE;

    // Bo3 match-level aggregation
    const aggregatedBo3Stats = useMemo(() => aggregateBo3StatBlocks(filteredBreakdowns), [filteredBreakdowns]);
    const aggregatedBo3Matchups = useMemo(() => aggregateBo3Matchups(filteredBreakdowns), [filteredBreakdowns]);
    const bo3Streaks = useMemo(() => aggregateBo3Streaks(filteredBreakdowns), [filteredBreakdowns]);
    // Only show Bo3 section when:
    // - mode filter is "All" or "bestOfThree" (NOT exclusively "bestOfOne")
    // - and actual Bo3 data exists in the breakdowns
    const showBo3Section = useMemo(() => {
        if (modeFilter === 'bestOfOne') return false;
        return hasBo3Data(filteredBreakdowns);
    }, [filteredBreakdowns, modeFilter]);

    // Bo3 radar series (per-deck for multi-deck)
    const bo3RadarSeries = useMemo(() => {
        if (!showBo3Section) return [];
        if (allStats.length <= 1) {
            return [{ label: deckName, seriesKey: deckId, matchups: aggregatedBo3Matchups ?? [] }];
        }
        return allStats.map((s) => {
            const deckBreakdowns = filterBreakdowns([s], activeFilters);
            const deckBo3Matchups = aggregateBo3Matchups(deckBreakdowns);
            const name = s.deckId === deckId
                ? deckName
                : userDecks.find((d) => d.id === s.deckId)?.name ?? s.deckId;
            return { label: name, seriesKey: s.deckId, matchups: deckBo3Matchups ?? [] };
        });
    }, [allStats, activeFilters, deckId, deckName, userDecks, aggregatedBo3Matchups, showBo3Section]);

    // Radar chart series: when multiple decks are selected, show per-deck overlays
    const radarSeries = useMemo(() => {
        if (allStats.length <= 1) {
            // Single deck — one series
            return [{ label: deckName, seriesKey: deckId, matchups: aggregatedMatchups }];
        }
        // Multi-deck: build one series per deck from its own filtered breakdowns
        return allStats.map((s) => {
            const deckBreakdowns = filterBreakdowns([s], activeFilters);
            const deckMatchups = aggregateMatchups(deckBreakdowns.map((b) => b.matchups));
            const name = s.deckId === deckId
                ? deckName
                : userDecks.find((d) => d.id === s.deckId)?.name ?? s.deckId;
            return { label: name, seriesKey: s.deckId, matchups: deckMatchups };
        });
    }, [allStats, activeFilters, deckId, deckName, userDecks, aggregatedMatchups]);

    // Separate "show aggregated" toggles so game-level and Bo3 radars do not cross-control.
    const [showAggregatedGameRadar, setShowAggregatedGameRadar] = useState(false);
    const [showAggregatedBo3Radar, setShowAggregatedBo3Radar] = useState(false);

    // Per-section radar controls
    const gameRadarControls = useRadarControls(aggregatedMatchups);
    const bo3RadarControls = useRadarControls(aggregatedBo3Matchups ?? undefined);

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
            bo3Overall: aggregatedBo3Stats ?? undefined,
            bo3Matchups: aggregatedBo3Matchups ?? undefined,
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
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 items-stretch sm:items-end">
                        <div className="flex flex-col gap-1 sm:min-w-[200px] sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Set</span>
                            <AppSelect
                                value={setIdFilter}
                                onValueChange={setSetIdFilter}
                                className="h-8 text-sm"
                                options={[
                                    { value: ALL_VALUE, label: 'All Sets' },
                                    ...filterOptions.setIds.map((s) => ({ value: s, label: setNameMap[s] ?? s })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 sm:min-w-[130px] sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Queue</span>
                            <AppSelect
                                value={matchmakingFilter}
                                onValueChange={setMatchmakingFilter}
                                className="h-8 text-sm"
                                options={[
                                    { value: ALL_VALUE, label: 'All Queues' },
                                    ...filterOptions.matchmakingTypes.map((m) => ({ value: m, label: m })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 sm:min-w-[130px] sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Format</span>
                            <FormatSelect
                                value={formatFilter}
                                onValueChange={setFormatFilter}
                                allValue={ALL_VALUE}
                                options={filterOptions.formats.map((f: string) => ({ value: f }))}
                                className="h-8 text-sm w-full text-left"
                            />
                        </div>
                        <div className="flex flex-col gap-1 sm:min-w-[130px] sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">Mode</span>
                            <AppSelect
                                value={modeFilter}
                                onValueChange={setModeFilter}
                                className="h-8 text-sm"
                                options={[
                                    { value: ALL_VALUE, label: 'All Modes' },
                                    ...filterOptions.modes.map((m) => ({ value: m, label: ModeLabels[m] ?? m })),
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1 sm:min-w-[140px] sm:max-w-[200px] sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">
                                Min turns{minTurn > 1 ? ` (${minTurn}+)` : ''}
                            </span>
                            <input
                                type="range"
                                min={1}
                                max={Math.max(maxTurn, 2)}
                                value={minTurn}
                                onChange={(e) => setMinTurn(Number(e.target.value))}
                                disabled={!perTurnStatsAvailable}
                                title={!perTurnStatsAvailable
                                    ? 'Per-turn game stats are not available for this view (legacy data). Play new games to enable this filter.'
                                    : undefined}
                                className={`h-8 w-full accent-primary ${perTurnStatsAvailable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
                                aria-label={`Minimum turns: ${minTurn}`}
                            />
                        </div>
                        <AppButton variant="secondary" size="sm" onClick={handleExportCsv}>
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </AppButton>
                    </div>
                    {!perTurnStatsAvailable && totalGames(aggregatedStats.total) > 0 && (
                        <p className="mt-3 text-sm text-amber-700 dark:text-amber-400/90 border border-amber-500/30 rounded-md px-3 py-2 bg-amber-500/10">
                            Game length filtering is unavailable here because per-turn totals are missing (older stats).
                            Overall wins, losses, and charts below use all games. New matches will populate turn-level data.
                        </p>
                    )}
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
                                <Select value={deckPickerValue} onValueChange={setDeckPickerValue}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Choose a deck...">
                                            {deckPickerValue && (() => {
                                                const d = selectableDecks.find((d) => d.id === deckPickerValue);
                                                return d ? (
                                                    <span className="flex items-center gap-2">
                                                        <InkColorIcons size="md" colors={d.inkColors.join('/')} className="flex items-center -space-x-1" />
                                                        <span>{d.name}</span>
                                                    </span>
                                                ) : null;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {selectableDecks
                                            .filter((d) => !additionalDeckIds.includes(d.id))
                                            .map((d) => (
                                                <SelectItem key={d.id} value={d.id}>
                                                    <span className="flex items-center gap-2">
                                                        <InkColorIcons size="md" colors={d.inkColors.join('/')} className="flex items-center -space-x-1" />
                                                        <span>{d.name}</span>
                                                    </span>
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <AppButton
                                size="sm"
                                onClick={() => {
                                    if (deckPickerValue && deckPickerValue !== '') {
                                        const idToAdd = deckPickerValue;
                                        setAdditionalDeckIds((prev) =>
                                            prev.includes(idToAdd) ? prev : [...prev, idToAdd]
                                        );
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
                                                size="md"
                                                colors={deckInfo.inkColors.join('/')}
                                                className="flex items-center -space-x-1"
                                            />
                                            <span className="text-foreground">{deckInfo.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => setAdditionalDeckIds((prev) => prev.filter((id) => id !== addedId))}
                                                className="ml-1 w-6 h-6 sm:w-4 sm:h-4 flex items-center justify-center rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                                                aria-label="Remove"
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
            <OverallStatsCards overall={aggregatedStats} currentWinStreak={streaks.currentWinStreak} longestWinStreak={streaks.longestWinStreak} showStreaks={allFiltersSet} />

            {/* Charts row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            {/* Bo3 Match Stats section — only shown when Bo3 data exists */}
            {showBo3Section && aggregatedBo3Stats && (
                <>
                    <Card>
                        <CardHeader className="pb-2">
                            <h4 className="text-sm font-semibold text-foreground">Match Stats (Bo3 Sets)</h4>
                            <p className="text-xs text-muted-foreground">Win rates for completed Best-of-Three sets, not individual games</p>
                        </CardHeader>
                        <CardContent>
                            <OverallStatsCards
                                overall={aggregatedBo3Stats}
                                currentWinStreak={bo3Streaks?.currentBo3WinStreak ?? 0}
                                longestWinStreak={bo3Streaks?.longestBo3WinStreak ?? 0}
                                showStreaks={allFiltersSet}
                            />
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <h4 className="text-sm font-semibold text-foreground">Match W/L/D (Bo3)</h4>
                            </CardHeader>
                            <CardContent>
                                <WinLossDonut record={aggregatedBo3Stats.total} />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <h4 className="text-sm font-semibold text-foreground">Match OTP vs OTD (Bo3)</h4>
                            </CardHeader>
                            <CardContent>
                                <OtpOtdBarChart stats={aggregatedBo3Stats} />
                            </CardContent>
                        </Card>
                    </div>

                    {aggregatedBo3Matchups && aggregatedBo3Matchups.length > 0 && (
                        <RadarChartCard
                            title="Match Matchup Win Rates (Bo3)"
                            subtitle="Set win % against each color combination"
                            series={bo3RadarSeries}
                            aggregatedMatchups={aggregatedBo3Matchups}
                            showAggregated={showAggregatedBo3Radar}
                            onShowAggregatedChange={setShowAggregatedBo3Radar}
                            showAggregatedToggle={additionalDeckIds.length > 0}
                            minGamesLabel="Min matches:"
                            controls={bo3RadarControls}
                        />
                    )}

                    {aggregatedBo3Matchups && aggregatedBo3Matchups.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <h4 className="text-sm font-semibold text-foreground">Match Matchup Details (Bo3)</h4>
                            </CardHeader>
                            <CardContent>
                                <MatchupTable matchups={aggregatedBo3Matchups} />
                            </CardContent>
                        </Card>
                    )}
                </>
            )}

            {/* Matchup note when min-turn filter is active (matchups have no by-turn breakdown) */}
            {minTurn > 1 && perTurnStatsAvailable && (
                <p className="text-xs text-muted-foreground px-1">
                    Matchup data is not filtered by min turns — per-turn breakdowns are only tracked at the game level.
                </p>
            )}

            {/* Radar chart */}
            <RadarChartCard
                title="Matchup Win Rates by Opponent Colors"
                subtitle="Win % against each color combination"
                series={radarSeries}
                aggregatedMatchups={aggregatedMatchups}
                showAggregated={showAggregatedGameRadar}
                onShowAggregatedChange={setShowAggregatedGameRadar}
                showAggregatedToggle={additionalDeckIds.length > 0}
                controls={gameRadarControls}
            />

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
                    <RecentResultsStrip results={filteredRecentResults} max={30} minTurn={minTurn} />
                </CardContent>
            </Card>
        </div>
    );
};
