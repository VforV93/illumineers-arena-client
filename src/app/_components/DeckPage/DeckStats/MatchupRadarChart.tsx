"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Legend,
    Tooltip,
} from "recharts";
import type { IColorMatchupRecord } from "@/app/_hooks/data/deckStats.types";
import { winRate, totalGames } from "./deckStatsUtils";
import { SERIES_COLORS } from "@/app/_constants/statsColors";

export type RadarViewMode = "total" | "otp" | "otd";

export interface MatchupRadarSeries {
    /** Legend / tooltip display name */
    label: string;
    /**
     * Stable unique id for this series in chart data (Recharts `dataKey`).
     * When comparing decks, pass a deck id here so duplicate display names do not
     * overwrite the same row fields.
     */
    seriesKey?: string;
    matchups: IColorMatchupRecord[];
}

/** Row-field / `dataKey` names must be unique; labels alone are not. */
function resolveRadarDataKeys(series: MatchupRadarSeries[]): string[] {
    const bases = series.map((s) => s.seriesKey ?? s.label);
    const tally = new Map<string, number>();
    for (const b of bases) tally.set(b, (tally.get(b) ?? 0) + 1);
    const used = new Map<string, number>();
    return bases.map((b) => {
        if ((tally.get(b) ?? 0) <= 1) return b;
        const n = (used.get(b) ?? 0) + 1;
        used.set(b, n);
        return n === 1 ? b : `${b}__${n}`;
    });
}

interface MatchupRadarChartProps {
    /** Array of series to overlay. Single deck = 1 entry. Multi-deck = multiple. */
    series: MatchupRadarSeries[];
    /** When true and multiple series exist, show an extra aggregated series */
    showAggregated?: boolean;
    /** Pre-merged matchups for the aggregated series */
    aggregatedMatchups?: IColorMatchupRecord[];
    /** Which win-rate slice to display: total, otp, or otd */
    viewMode?: RadarViewMode;
    /** Minimum total games for a matchup to appear in the chart */
    minGames?: number;
}

/** Returns win rate from the correct slice of a matchup record. */
function matchupWinRate(m: IColorMatchupRecord, mode: RadarViewMode): number {
    if (mode === "otp") return winRate(m.otp);
    if (mode === "otd") return winRate(m.otd);
    return winRate(m.total);
}

/** Returns total games from the correct slice. */
function matchupGames(m: IColorMatchupRecord, mode: RadarViewMode): number {
    if (mode === "otp") return totalGames(m.otp);
    if (mode === "otd") return totalGames(m.otd);
    return totalGames(m.total);
}

// Custom tick that renders ink color icons instead of text labels
const InkColorTick: React.FC<{
    x?: number;
    y?: number;
    payload?: { value: string };
}> = ({ x = 0, y = 0, payload }) => {
    if (!payload?.value) return null;
    // payload.value is like "Amber / Steel" — split on " / "
    const colors = payload.value
        .split(" / ")
        .map((c) => c.toLowerCase().trim());

    const iconSize = 20;
    const gap = 2;
    const pad = 4;
    const totalWidth = colors.length * iconSize + (colors.length - 1) * gap;
    const startX = x - totalWidth / 2;

    return (
        <g>
            <rect
                x={startX - pad}
                y={y - iconSize / 2 - pad}
                width={totalWidth + pad * 2}
                height={iconSize + pad * 2}
                rx={5}
                fill="rgba(11,16,42,0.7)"
            />
            {colors.map((color, i) => (
                <image
                    key={color}
                    href={`/lorcana/inks/${color}.svg`}
                    x={startX + i * (iconSize + gap)}
                    y={y - iconSize / 2}
                    width={iconSize}
                    height={iconSize}
                />
            ))}
        </g>
    );
};

export const MatchupRadarChart: React.FC<MatchupRadarChartProps> = ({
    series,
    showAggregated = false,
    aggregatedMatchups,
    viewMode = "total",
    minGames,
}) => {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [chartSize, setChartSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const el = wrapperRef.current;
        if (!el) return;

        const updateSize = () => {
            setChartSize({
                width: el.clientWidth,
                height: el.clientHeight,
            });
        };

        updateSize();

        const observer = new ResizeObserver(updateSize);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const minGamesThreshold = minGames ?? 0;

    // Collect all unique opponent colors that pass the threshold.
    // When multiple series exist and aggregatedMatchups are provided,
    // use the aggregated totals for the threshold check (not per-deck).
    const allOpponentColors = new Set<string>();
    if (aggregatedMatchups && series.length > 1) {
        for (const m of aggregatedMatchups) {
            if (totalGames(m.total) >= minGamesThreshold && matchupGames(m, viewMode) > 0) {
                allOpponentColors.add(m.opponentColors);
            }
        }
    } else {
        for (const s of series) {
            for (const m of s.matchups) {
                if (totalGames(m.total) >= minGamesThreshold && matchupGames(m, viewMode) > 0) {
                    allOpponentColors.add(m.opponentColors);
                }
            }
        }
    }
    const axes = Array.from(allOpponentColors).sort();
    const seriesDataKeys = resolveRadarDataKeys(series);

    if (axes.length === 0) {
        return (
            <p className="text-sm text-muted-foreground text-center py-8">
                No matchup data yet
            </p>
        );
    }

    // Build data: one object per axis, with a win-rate key for each series
    const data = axes.map((opColors) => {
        const point: Record<string, string | number> = {
            matchup: opColors
                .split("/")
                .map((c) => c.charAt(0).toUpperCase() + c.slice(1))
                .join(" / "),
        };
        series.forEach((s, si) => {
            const m = s.matchups.find((mr) => mr.opponentColors === opColors);
            point[seriesDataKeys[si]] = m ? matchupWinRate(m, viewMode) : 0;
        });
        // Add aggregated data key when needed
        if (showAggregated && aggregatedMatchups && series.length > 1) {
            const aggMatch = aggregatedMatchups.find((m) => m.opponentColors === opColors);
            point["__aggregated__"] = aggMatch ? matchupWinRate(aggMatch, viewMode) : 0;
        }
        return point;
    });

    return (
        <div ref={wrapperRef} className="w-full min-w-0 min-h-[280px] h-[280px] sm:min-h-[320px] sm:h-[320px] md:min-h-[400px] md:h-[400px]">
            {chartSize.width > 0 && chartSize.height > 0 && (
                <RadarChart width={chartSize.width} height={chartSize.height} cx="50%" cy="50%" outerRadius="70%" data={data}>
                    <PolarGrid stroke="rgba(255,255,255,0.2)" />
                    <PolarAngleAxis
                        dataKey="matchup"
                        tick={<InkColorTick />}
                    />
                    <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tick={{ fill: "#ffffff", fontSize: 10 }}
                        tickFormatter={(v: number) => `${v}%`}
                    />
                    {series.map((s, i) => (
                        <Radar
                            key={seriesDataKeys[i]}
                            name={s.label}
                            dataKey={seriesDataKeys[i]}
                            stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
                            fill={SERIES_COLORS[i % SERIES_COLORS.length]}
                            fillOpacity={0.2}
                            strokeWidth={2.5}
                        />
                    ))}
                    {showAggregated && aggregatedMatchups && series.length > 1 && (
                        <Radar
                            name="Aggregated"
                            dataKey="__aggregated__"
                            stroke="#ffffff"
                            fill="none"
                            strokeWidth={2.5}
                            strokeDasharray="5 5"
                        />
                    )}
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#0b102a",
                            border: "1px solid rgba(148,163,184,0.5)",
                            borderRadius: "8px",
                            color: "#f9fafb",
                        }}
                        formatter={(value: unknown) => [
                            typeof value === "number" ? `${value.toFixed(1)}%` : String(value),
                        ]}
                    />
                    {(series.length > 1 || (showAggregated && aggregatedMatchups && series.length > 1)) && <Legend />}
                </RadarChart>
            )}
        </div>
    );
};
