"use client";

import React from "react";
import type { IStatBlock } from "@/app/_hooks/data/deckStats.types";
import { winRate, totalGames } from "./deckStatsUtils";
import { KpiCard } from "@/app/_components/Stats/KpiCard";

interface OverallStatsCardsProps {
    overall: IStatBlock;
    currentWinStreak: number;
    longestWinStreak: number;
    /** When false, hides the streak cards (useful when aggregating across multiple breakdowns). Defaults to true. */
    showStreaks?: boolean;
}

export const OverallStatsCards: React.FC<OverallStatsCardsProps> = ({
    overall,
    currentWinStreak,
    longestWinStreak,
    showStreaks = true,
}) => {
    const total = totalGames(overall.total);
    const wr = winRate(overall.total);
    const otpWr = winRate(overall.otp);
    const otdWr = winRate(overall.otd);

    return (
        <div className="flex flex-wrap gap-3">
            <KpiCard
                label="Total Games"
                value={total}
                sub={`${overall.total.wins}W / ${overall.total.losses}L / ${overall.total.draws}D`}
            />
            <KpiCard
                label="Win Rate"
                value={`${wr.toFixed(1)}%`}
                sub={total === 0 ? "No games yet" : `${overall.total.wins} wins`}
            />
            <KpiCard
                label="OTP Win Rate"
                value={`${otpWr.toFixed(1)}%`}
                sub={`${totalGames(overall.otp)} games on the play`}
            />
            <KpiCard
                label="OTD Win Rate"
                value={`${otdWr.toFixed(1)}%`}
                sub={`${totalGames(overall.otd)} games on the draw`}
            />
            {showStreaks && (
                <>
                    <KpiCard label="Win Streak" value={currentWinStreak} sub="current" />
                    <KpiCard label="Best Streak" value={longestWinStreak} sub="longest" />
                </>
            )}
        </div>
    );
};
