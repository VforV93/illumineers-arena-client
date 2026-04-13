import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { RecentResultsStrip } from "./RecentResultsStrip";
import type { IRecentGameResult } from "@/app/_hooks/data/deckStats.types";

const makeResult = (
    overrides: Partial<IRecentGameResult> & { gameId: string }
): IRecentGameResult => ({
    gameId: overrides.gameId,
    result: overrides.result ?? "win",
    opponentColors: overrides.opponentColors ?? "amber/steel",
    matchmakingType: overrides.matchmakingType ?? "Quick",
    format: overrides.format ?? "core",
    mode: overrides.mode ?? "bestOfOne",
    setId: overrides.setId ?? "set11",
    otp: overrides.otp ?? true,
    playedAt: overrides.playedAt ?? new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    turnNumber: overrides.turnNumber!,
});

const sampleResults: IRecentGameResult[] = [
    makeResult({ gameId: "g1", result: "win", otp: true, turnNumber: 12, opponentColors: "amber/steel" }),
    makeResult({ gameId: "g2", result: "loss", otp: false, turnNumber: 8, opponentColors: "ruby/sapphire", playedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g3", result: "win", otp: true, turnNumber: 15, opponentColors: "emerald/amethyst", playedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g4", result: "loss", otp: false, turnNumber: 1, opponentColors: "amber/ruby", playedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g5", result: "win", otp: true, turnNumber: 9, opponentColors: "steel/sapphire", playedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g6", result: "draw", otp: false, turnNumber: 20, opponentColors: "emerald/steel", playedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g7", result: "win", otp: true, turnNumber: 2, opponentColors: "ruby/emerald", playedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() }),
    makeResult({ gameId: "g8", result: "loss", otp: false, turnNumber: 6, opponentColors: "amber/amethyst", playedAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString() }),
];

const meta: Meta<typeof RecentResultsStrip> = {
    title: "DeckStats/RecentResultsStrip",
    component: RecentResultsStrip,
    parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj<typeof RecentResultsStrip>;

export const Default: Story = {
    args: {
        results: sampleResults,
        max: 20,
        minTurn: 1,
    },
};

export const WithTurnBadges: Story = {
    args: {
        results: sampleResults,
        max: 20,
        minTurn: 1,
    },
};

export const MinTurnFilterActive: Story = {
    name: "Min turns = 5 (short games faded)",
    args: {
        results: sampleResults,
        max: 20,
        minTurn: 5,
    },
};

export const MinTurnFilterStrict: Story = {
    name: "Min turns = 10 (many games faded)",
    args: {
        results: sampleResults,
        max: 20,
        minTurn: 10,
    },
};

export const NoTurnData: Story = {
    name: "Old results — no turnNumber field",
    args: {
        results: sampleResults.map((r) => ({ ...r, turnNumber: undefined as unknown as number })),
        max: 20,
        minTurn: 5,
    },
};

export const Interactive: Story = {
    name: "Interactive — adjust min turns",
    render: () => {
        const [minTurn, setMinTurn] = React.useState(1);
        return (
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Min turns: {minTurn}
                    </label>
                    <input
                        type="range"
                        min={1}
                        max={20}
                        value={minTurn}
                        onChange={(e) => setMinTurn(Number(e.target.value))}
                        className="w-48 accent-primary cursor-pointer"
                    />
                </div>
                <RecentResultsStrip results={sampleResults} max={20} minTurn={minTurn} />
            </div>
        );
    },
};

export const EmptyState: Story = {
    args: {
        results: [],
        max: 20,
        minTurn: 1,
    },
};
