"use client";

import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import type { IStatBlock, IWinLossRecord } from "@/app/_hooks/data/deckStats.types";
import { CHART_FILL } from "@/app/_constants/statsColors";

interface OtpOtdBarChartProps {
    stats: IStatBlock;
}

function winRateSummary(record: IWinLossRecord): { winPct: string; total: number } {
    const { wins, losses, draws } = record;
    const total = wins + losses + draws;
    const winPct = total === 0 ? "0.0" : ((wins / total) * 100).toFixed(1);
    return { winPct, total };
}

export const OtpOtdBarChart: React.FC<OtpOtdBarChartProps> = ({ stats }) => {
    const rows = [
        { chartShort: "OTP" as const, summaryHeading: "On the Play", record: stats.otp },
        { chartShort: "OTD" as const, summaryHeading: "On the Draw", record: stats.otd },
    ].map(({ chartShort, summaryHeading, record }) => {
        const { winPct, total } = winRateSummary(record);
        return { chartShort, summaryHeading, record, winPct, total };
    });

    const data = rows.map((r) => ({
        name: `${r.chartShort} (${r.winPct}%)`,
        Wins: r.record.wins,
        Losses: r.record.losses,
        Draws: r.record.draws,
    }));

    return (
        <div className="flex flex-col gap-2">
            <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#ffffff" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#ffffff" }} />
                    <Tooltip
                        contentStyle={{ background: "#0b102a", border: "1px solid rgba(148,163,184,0.5)", borderRadius: "8px" }}
                        labelStyle={{ color: "#f9fafb" }}
                        itemStyle={{ color: "#f9fafb" }}
                    />
                    <Legend />
                    <Bar dataKey="Wins" fill={CHART_FILL.win} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Losses" fill={CHART_FILL.loss} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Draws" fill={CHART_FILL.draw} radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
            <div className="flex flex-col sm:flex-row justify-around gap-1 sm:gap-4 text-xs text-muted-foreground">
                {rows.map((r) => (
                    <span key={r.chartShort}>
                        {r.summaryHeading}:{" "}
                        <span className="font-medium text-foreground">{r.winPct}%</span> win rate ({r.total} games)
                    </span>
                ))}
            </div>
        </div>
    );
};
