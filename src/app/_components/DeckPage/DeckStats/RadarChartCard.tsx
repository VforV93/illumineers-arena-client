'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/app/_components/ui/card';
import { ToggleButtonGroup } from '@/app/_components/ui/ToggleButtonGroup';
import { AppCheckbox } from '@/app/_components/ui/AppCheckbox';
import { MatchupRadarChart } from './MatchupRadarChart';
import type { MatchupRadarSeries, RadarViewMode } from './MatchupRadarChart';
import type { IColorMatchupRecord } from '@/app/_hooks/data/deckStats.types';
import { winRate, totalGames } from './deckStatsUtils';
import type { RadarControls } from './useRadarControls';

/**
 * When multiple view modes are selected (e.g. Total + OTP + OTD), renders them
 * as separate series on a SINGLE radar chart instead of separate charts.
 * Each mode becomes its own colored series with a label.
 */
const MultiModeRadar: React.FC<{
    series: MatchupRadarSeries[];
    aggregatedMatchups: IColorMatchupRecord[] | undefined;
    modes: RadarViewMode[];
    minGames: number;
}> = ({ series, aggregatedMatchups, modes, minGames }) => {
    // Build one series per mode from the first series' matchups
    // (for global stats, series has 1 entry; for deck stats it may have multiple)
    const source = aggregatedMatchups ?? (series.length > 0 ? series[0].matchups : []);

    const multiSeries: MatchupRadarSeries[] = useMemo(() => {
        return modes.map((mode) => {
            const label = mode === 'total' ? 'Total' : mode.toUpperCase();
            const matchups: IColorMatchupRecord[] = source.map((m) => {
                // Create a modified record where "total" shows the win rate for this mode
                const modeRecord = mode === 'otp' ? m.otp : mode === 'otd' ? m.otd : m.total;
                return {
                    opponentColors: m.opponentColors,
                    total: modeRecord,
                    otp: modeRecord,
                    otd: modeRecord,
                };
            });
            return { label, seriesKey: `mode:${mode}`, matchups };
        });
    }, [source, modes]);

    return (
        <MatchupRadarChart
            series={multiSeries}
            showAggregated={false}
            aggregatedMatchups={source}
            viewMode="total"
            minGames={minGames}
        />
    );
};

interface RadarChartCardProps {
    title: string;
    subtitle?: string;
    series: MatchupRadarSeries[];
    aggregatedMatchups: IColorMatchupRecord[] | undefined;
    showAggregated: boolean;
    onShowAggregatedChange: (show: boolean) => void;
    showAggregatedToggle: boolean;
    /** Label for the min-games slider (e.g. "Min games:" or "Min matches:") */
    minGamesLabel?: string;
    controls: RadarControls;
}

export const RadarChartCard: React.FC<RadarChartCardProps> = ({
    title,
    subtitle,
    series,
    aggregatedMatchups,
    showAggregated,
    onShowAggregatedChange,
    showAggregatedToggle,
    minGamesLabel = 'Min games:',
    controls,
}) => {
    const { viewModes, handleToggleMode, sortedModes, minGames, setMinGames, maxGames } = controls;

    return (
        <Card>
            <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
                        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Total / OTP / OTD multi-toggle */}
                        <ToggleButtonGroup
                            options={['total', 'otp', 'otd'] as const}
                            selected={viewModes}
                            onToggle={handleToggleMode}
                            renderLabel={(mode) => mode === 'total' ? 'Total' : mode.toUpperCase()}
                            size="xs"
                        />
                        {showAggregatedToggle && (
                            <AppCheckbox
                                checked={showAggregated}
                                onCheckedChange={onShowAggregatedChange}
                                label={<span className="text-xs text-muted-foreground">Show aggregated</span>}
                            />
                        )}
                    </div>
                </div>
                {/* Min games/matches filter slider */}
                {aggregatedMatchups && aggregatedMatchups.length > 0 && (
                    <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{minGamesLabel}</span>
                        <input
                            type="range"
                            min={1}
                            max={maxGames}
                            value={minGames}
                            onChange={(e) => setMinGames(Number(e.target.value))}
                            className="flex-1 h-2.5 rounded-full appearance-none cursor-pointer bg-muted accent-primary"
                            aria-label={minGamesLabel}
                        />
                        <span className="text-xs font-medium text-foreground min-w-[24px] text-right">{minGames}</span>
                    </div>
                )}
            </CardHeader>
            <CardContent>
                {sortedModes.length === 1 ? (
                    <MatchupRadarChart
                        series={series}
                        showAggregated={showAggregated}
                        aggregatedMatchups={aggregatedMatchups}
                        viewMode={sortedModes[0]}
                        minGames={minGames}
                    />
                ) : (
                    <MultiModeRadar
                        series={series}
                        aggregatedMatchups={aggregatedMatchups}
                        modes={sortedModes}
                        minGames={minGames}
                    />
                )}
            </CardContent>
        </Card>
    );
};
