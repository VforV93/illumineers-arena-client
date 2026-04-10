"use client";

import React from "react";

export const BADGE_BASE =
    "inline-flex items-center justify-center rounded-full w-12 py-0.5 text-xs font-semibold shrink-0";

export function isBot(matchmakingType?: string): boolean {
    return matchmakingType === "Bot";
}

export type GameResult = "win" | "loss" | "draw";

export function ResultBadge({ result }: { result: GameResult }) {
    if (result === "win") {
        return (
            <span
                className={`${BADGE_BASE} bg-green-500/20 text-green-600 dark:text-green-400 ring-1 ring-green-500/30`}
            >
                WIN
            </span>
        );
    }
    if (result === "loss") {
        return (
            <span
                className={`${BADGE_BASE} bg-red-500/20 text-red-600 dark:text-red-400 ring-1 ring-red-500/30`}
            >
                LOSS
            </span>
        );
    }
    return (
        <span className={`${BADGE_BASE} bg-muted text-muted-foreground ring-1 ring-border`}>
            DRAW
        </span>
    );
}

/** Parses a Bo3 score string like "2-1" into a win/loss/draw result. */
export function scoreToResult(score: string): GameResult {
    const parts = score.split("-");
    const myWins = parseInt(parts[0] ?? "0", 10);
    const oppWins = parseInt(parts[1] ?? "0", 10);
    if (myWins > oppWins) return "win";
    if (oppWins > myWins) return "loss";
    return "draw";
}
