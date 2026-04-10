"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, BarChart3, Users, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/app/_components/ui/card";
import { AppSelect } from "@/app/_components/ui/AppSelect/AppSelect";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/app/_components/ui/select";
import { FormatBadge } from "@/app/_components/ui/badge";
import type { LorcanaGameFormat } from "@/app/_constants/constants";
import { ToggleButtonGroup } from "@/app/_components/ui/ToggleButtonGroup";
import { MatchupMatrix } from "@/app/_components/Stats/MatchupMatrix";
import { KpiCard } from "./KpiCard";
import { PlayDrawBar } from "./PlayDrawBar";
import {
    RadarChartCard,
    MatchupTable,
    useRadarControls,
} from "@/app/_components/DeckPage/DeckStats";
import { formatDuration } from "./globalStatsUtils";
import { useGlobalStatsPageData } from "./useGlobalStatsPageData";
import type { TimeMode } from "./useGlobalStatsPageData";

export const GlobalStatsPage: React.FC = () => {
    const {
        timeMode,
        setTimeMode,
        effectiveSetId,
        setSelectedSetId,
        setOptions,
        weekIndex,
        setWeekIndex,
        canGoPrev,
        canGoNext,
        weekLabel,
        filterMatchmakingType,
        setFilterMatchmakingType,
        filterFormat,
        setFilterFormat,
        filterMode,
        setFilterMode,
        matchmakingTypeOptions,
        formatOptions,
        modeOptions,
        overview,
        colorPairRecords,
        matchColorPairRecords,
        matrixData,
        bo3MatrixData,
        showBo3,
        gameAdvantageText,
        matchAdvantageText,
        computedAt,
        isLoading,
        hasData,
    } = useGlobalStatsPageData();

    const timeModeSet = useMemo(() => new Set([timeMode]), [timeMode]);

    // UI-only controls for radar charts and matrix sliders
    const gameRadarControls = useRadarControls(colorPairRecords);
    const matchRadarControls = useRadarControls(matchColorPairRecords);
    const [matrixMinGames, setMatrixMinGames] = useState(1);
    const [matchMatrixMinGames, setMatchMatrixMinGames] = useState(1);

    return (
        <div className="space-y-6 pt-3">
            {/* Title */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
                    <BarChart3 className="w-6 h-6 text-primary" />
                    Meta Insights
                </h1>
                <p className="text-sm text-muted-foreground">
                    Server-wide game statistics across all queues and formats.
                </p>
            </div>

            {/* Time mode toggle + week navigator */}
            <div className="flex flex-wrap items-center gap-3">
                <ToggleButtonGroup
                    options={["allTime", "byWeek"] as const}
                    selected={timeModeSet}
                    onToggle={(mode) => { setTimeMode(mode); setWeekIndex(0); }}
                    renderLabel={(mode) => mode === "allTime" ? "All Time" : "By Week"}
                    size="sm"
                />

                {timeMode === "allTime" && setOptions.length > 0 && (
                    <AppSelect
                        value={effectiveSetId}
                        onValueChange={setSelectedSetId}
                        options={setOptions}
                        placeholder="Select set..."
                        className="w-full sm:w-[200px] h-8 text-sm"
                    />
                )}

                {timeMode === "byWeek" && (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setWeekIndex((i) => i + 1)}
                            disabled={!canGoPrev}
                            className="p-2 sm:p-1 rounded hover:bg-muted/60 disabled:opacity-40 transition-colors"
                            aria-label="Previous week"
                        >
                            <ChevronLeft className="w-5 h-5 sm:w-4 sm:h-4" />
                        </button>
                        <span className="text-sm text-foreground min-w-[140px] sm:min-w-[180px] text-center">
                            {weekLabel}
                        </span>
                        <button
                            type="button"
                            onClick={() => setWeekIndex((i) => i - 1)}
                            disabled={!canGoNext}
                            className="p-2 sm:p-1 rounded hover:bg-muted/60 disabled:opacity-40 transition-colors"
                            aria-label="Next week"
                        >
                            <ChevronRight className="w-5 h-5 sm:w-4 sm:h-4" />
                        </button>

                        {setOptions.length > 0 && (
                            <AppSelect
                                value={effectiveSetId}
                                onValueChange={setSelectedSetId}
                                options={setOptions}
                                placeholder="All sets"
                                className="w-full sm:w-[200px] h-8 text-sm"
                            />
                        )}
                    </div>
                )}
            </div>

            {/* Filter row */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
                <AppSelect
                    value={filterMatchmakingType}
                    onValueChange={setFilterMatchmakingType}
                    options={matchmakingTypeOptions}
                    placeholder="All queues"
                    className="w-full sm:w-[140px] h-8 text-sm"
                />
                <Select value={filterFormat} onValueChange={setFilterFormat}>
                    <SelectTrigger className="w-full sm:w-[140px] h-8 text-sm text-left">
                        <SelectValue placeholder="All formats">
                            {filterFormat === formatOptions[0]?.value
                                ? 'All formats'
                                : <FormatBadge format={filterFormat as LorcanaGameFormat} fullLabel className="text-[10px]" />}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={formatOptions[0]?.value ?? '__all__'}>All formats</SelectItem>
                        {formatOptions.slice(1).map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                                <FormatBadge format={opt.value as LorcanaGameFormat} fullLabel className="text-[10px]" />
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <AppSelect
                    value={filterMode}
                    onValueChange={setFilterMode}
                    options={modeOptions}
                    placeholder="All modes"
                    className="w-full sm:w-[140px] h-8 text-sm"
                />
            </div>

            {/* Loading state */}
            {isLoading && (
                <div className="py-16 text-center text-muted-foreground">
                    Loading statistics...
                </div>
            )}

            {/* Empty state */}
            {!isLoading && !hasData && (
                <div className="py-16 text-center text-muted-foreground">
                    No data available for this selection.
                </div>
            )}

            {/* Main content */}
            {!isLoading && hasData && (
                <div className="space-y-6">
                    {/* KPI cards */}
                    <div className="flex flex-wrap gap-3">
                        <KpiCard
                            icon={<BarChart3 className="w-4 h-4" />}
                            label="Total Games"
                            value={overview.totalGames.toLocaleString()}
                        />
                        <KpiCard
                            icon={<Users className="w-4 h-4" />}
                            label="Active Players"
                            value={overview.uniquePlayers.toLocaleString()}
                        />
                        <KpiCard
                            icon={<TrendingUp className="w-4 h-4" />}
                            label="Avg Turns"
                            value={
                                overview.avgTurnNumber != null
                                    ? overview.avgTurnNumber.toFixed(1)
                                    : "—"
                            }
                        />
                        <KpiCard
                            icon={<Clock className="w-4 h-4" />}
                            label="Avg Duration"
                            value={formatDuration(overview.avgDurationMs)}
                        />
                    </div>

                    {/* Play / Draw Impact */}
                    <div className={`grid gap-4 ${showBo3 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                        <Card>
                            <CardHeader className="pb-2">
                                <h4 className="text-sm font-semibold text-foreground">
                                    Play / Draw Impact{showBo3 ? ' (Per Game)' : ''}
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                    Win rate by turn order across all filtered games.
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <PlayDrawBar
                                    label="On the play"
                                    rate={overview.otpWinRate}
                                    colorClass="bg-green-500"
                                />
                                <PlayDrawBar
                                    label="On the draw"
                                    rate={overview.otdWinRate}
                                    colorClass="bg-red-500"
                                />
                                {gameAdvantageText && (
                                    <p className="text-xs text-muted-foreground pt-1">
                                        {gameAdvantageText}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {showBo3 && (
                            <Card>
                                <CardHeader className="pb-2">
                                    <h4 className="text-sm font-semibold text-foreground">
                                        Play / Draw Impact (Per Match)
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                        Does the game-1 starting player tend to win the whole series?
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <PlayDrawBar
                                        label="On the play"
                                        rate={overview.matchOtpWinRate}
                                        colorClass="bg-green-500"
                                    />
                                    <PlayDrawBar
                                        label="On the draw"
                                        rate={overview.matchOtdWinRate}
                                        colorClass="bg-red-500"
                                    />
                                    {matchAdvantageText && (
                                        <p className="text-xs text-muted-foreground pt-1">
                                            {matchAdvantageText}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Color Pair Radar */}
                    <RadarChartCard
                        title="Color Pair Win Rates"
                        subtitle="Overall performance by ink color combination."
                        series={[{ label: "All Players", matchups: colorPairRecords }]}
                        aggregatedMatchups={colorPairRecords}
                        showAggregated={false}
                        onShowAggregatedChange={() => {}}
                        showAggregatedToggle={false}
                        controls={gameRadarControls}
                    />

                    {/* Matchup Matrix */}
                    <MatchupMatrix
                        data={matrixData}
                        minGames={matrixMinGames}
                        onMinGamesChange={setMatrixMinGames}
                        level="game"
                    />

                    {/* Color Pair Table */}
                    <Card>
                        <CardHeader className="pb-2">
                            <h4 className="text-sm font-semibold text-foreground">
                                Color Pair Table
                            </h4>
                            <p className="text-xs text-muted-foreground">
                                Sortable breakdown by ink combination.
                            </p>
                        </CardHeader>
                        <CardContent>
                            <MatchupTable matchups={colorPairRecords} />
                        </CardContent>
                    </Card>

                    {/* Bo3 Match section */}
                    {showBo3 && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 pt-2">
                                <div className="h-px flex-1 bg-border" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">
                                    Bo3 Match Data
                                </span>
                                <div className="h-px flex-1 bg-border" />
                            </div>

                            <RadarChartCard
                                title="Color Pair Match Win Rates"
                                subtitle="Match-level performance by ink color combination."
                                series={[{ label: "All Players", matchups: matchColorPairRecords }]}
                                aggregatedMatchups={matchColorPairRecords}
                                showAggregated={false}
                                onShowAggregatedChange={() => {}}
                                showAggregatedToggle={false}
                                minGamesLabel="Min matches:"
                                controls={matchRadarControls}
                            />

                            <MatchupMatrix
                                data={bo3MatrixData}
                                minGames={matchMatrixMinGames}
                                onMinGamesChange={setMatchMatrixMinGames}
                                level="match"
                            />

                            <Card>
                                <CardHeader className="pb-2">
                                    <h4 className="text-sm font-semibold text-foreground">
                                        Color Pair Match Table
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                        Sortable Bo3 match breakdown by ink combination.
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <MatchupTable matchups={matchColorPairRecords} />
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Footer */}
                    {computedAt && (
                        <p className="text-xs text-muted-foreground text-right pt-2">
                            Data last updated:{" "}
                            {new Date(computedAt).toLocaleString(undefined, {
                                dateStyle: "medium",
                                timeStyle: "short",
                            })}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};
