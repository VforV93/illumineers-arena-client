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
import type { IStatBlock } from "@/app/_hooks/data/deckStats.types";
import { CHART_FILL } from "@/app/_constants/statsColors";

interface OtpOtdBarChartProps {
    stats: IStatBlock;
}

function pct(wins: number, losses: number, draws: number): string {
    const total = wins + losses + draws;
    if (total === 0) return "0.0";
    return ((wins / total) * 100).toFixed(1);
}

export const OtpOtdBarChart: React.FC<OtpOtdBarChartProps> = ({ stats }) => {
    const otpTotal = stats.otp.wins + stats.otp.losses + stats.otp.draws;
    const otdTotal = stats.otd.wins + stats.otd.losses + stats.otd.draws;
    const otpWinPct = pct(stats.otp.wins, stats.otp.losses, stats.otp.draws);
    const otdWinPct = pct(stats.otd.wins, stats.otd.losses, stats.otd.draws);

    const data = [
        {
            name: `OTP (${otpWinPct}%)`,
            Wins: stats.otp.wins,
            Losses: stats.otp.losses,
            Draws: stats.otp.draws,
        },
        {
            name: `OTD (${otdWinPct}%)`,
            Wins: stats.otd.wins,
            Losses: stats.otd.losses,
            Draws: stats.otd.draws,
        },
    ];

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
            {/* Summary line with percentages */}
            <div className="flex flex-col sm:flex-row justify-around gap-1 sm:gap-4 text-xs text-muted-foreground">
                <span>On the Play: <span className="font-medium text-foreground">{otpWinPct}%</span> win rate ({otpTotal} games)</span>
                <span>On the Draw: <span className="font-medium text-foreground">{otdWinPct}%</span> win rate ({otdTotal} games)</span>
            </div>
        </div>
    );
};
