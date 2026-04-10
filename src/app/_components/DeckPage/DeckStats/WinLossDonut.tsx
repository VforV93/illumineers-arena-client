"use client";

import React from "react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import type { IWinLossRecord } from "@/app/_hooks/data/deckStats.types";
import { totalGames } from "./deckStatsUtils";
import { CHART_FILL } from "@/app/_constants/statsColors";

interface WinLossDonutProps {
    record: IWinLossRecord;
}

const COLORS = {
    Wins: CHART_FILL.win,
    Losses: CHART_FILL.loss,
    Draws: CHART_FILL.draw,
};

export const WinLossDonut: React.FC<WinLossDonutProps> = ({ record }) => {
    const total = totalGames(record);

    const data = [
        { name: "Wins", value: record.wins },
        { name: "Losses", value: record.losses },
        { name: "Draws", value: record.draws },
    ].filter((d) => d.value > 0);

    if (total === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[220px] text-muted-foreground text-sm">
                No games played yet
            </div>
        );
    }

    const winPct = ((record.wins / total) * 100).toFixed(1);

    return (
        <div className="flex flex-col items-center gap-2">
            <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={2}
                        dataKey="value"
                    >
                        {data.map((entry) => (
                            <Cell
                                key={entry.name}
                                fill={COLORS[entry.name as keyof typeof COLORS]}
                            />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value, name) => [
                            typeof value === "number"
                                ? `${value} (${((value / total) * 100).toFixed(1)}%)`
                                : String(value),
                            name,
                        ]}
                        contentStyle={{ background: "#0b102a", border: "1px solid rgba(148,163,184,0.5)", borderRadius: "8px" }}
                        labelStyle={{ color: "#f9fafb" }}
                        itemStyle={{ color: "#f9fafb" }}
                    />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
            <span className="text-lg font-bold text-foreground">{winPct}% win rate</span>
        </div>
    );
};
