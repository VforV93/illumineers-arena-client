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
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip
                        contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        labelStyle={{ color: "hsl(var(--popover-foreground))" }}
                        itemStyle={{ color: "hsl(var(--popover-foreground))" }}
                    />
                    <Legend />
                    <Bar dataKey="Wins" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Losses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Draws" fill="#6b7280" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
            {/* Summary line with percentages */}
            <div className="flex justify-around text-xs text-muted-foreground">
                <span>On the Play: <span className="font-medium text-foreground">{otpWinPct}%</span> win rate ({otpTotal} games)</span>
                <span>On the Draw: <span className="font-medium text-foreground">{otdWinPct}%</span> win rate ({otdTotal} games)</span>
            </div>
        </div>
    );
};
