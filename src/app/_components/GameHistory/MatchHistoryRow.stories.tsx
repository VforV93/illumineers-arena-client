import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MatchHistoryRow } from "./MatchHistoryRow";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

const base: IMyGameRecord = {
    gameId: "game-001",
    matchId: "match-001",
    sequenceNumber: 3,
    gameFormat: "core",
    gamesToWinMode: "bestOfThree",
    matchmakingType: "Quick",
    result: "win",
    wasOtp: true,
    myLore: 20,
    opponentLore: 14,
    myDeckId: "deck-abc",
    myDeckColors: ["amber", "steel"],
    opponentDeckId: "deck-xyz",
    opponentDeckColors: ["ruby", "emerald"],
    opponentSnapshot: {
        userId: "opp-001",
        username: "Challenger",
        role: "Common",
        avatar: undefined,
    },
    turnNumber: 10,
    durationMs: 45 * 60 * 1000,
    startedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    setId: "set11",
    bo3Score: "2-1",
};

const meta: Meta<typeof MatchHistoryRow> = {
    title: "Account/MatchHistoryRow",
    component: MatchHistoryRow,
    parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj<typeof MatchHistoryRow>;

export const MatchWin: Story = {
    args: { game: base, myUserId: "me-001", onViewLog: () => {}, onViewDeck: () => {} },
};

export const MatchLoss: Story = {
    args: {
        game: { ...base, bo3Score: "0-2", result: "loss" },
        myUserId: "me-001",
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const MatchDraw: Story = {
    args: {
        game: { ...base, bo3Score: "1-1", result: "draw" },
        myUserId: "me-001",
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const ListOfMatches: Story = {
    render: () => (
        <div className="w-full max-w-2xl border border-border rounded-lg">
            <MatchHistoryRow game={base} myUserId="me-001" onViewLog={() => {}} onViewDeck={() => {}} />
            <MatchHistoryRow
                game={{ ...base, matchId: "m2", bo3Score: "0-2", result: "loss" }}
                myUserId="me-001"
                onViewLog={() => {}}
                onViewDeck={() => {}}
            />
            <MatchHistoryRow
                game={{ ...base, matchId: "m3", bo3Score: "1-1", result: "draw" }}
                myUserId="me-001"
                onViewLog={() => {}}
                onViewDeck={() => {}}
            />
        </div>
    ),
};

export const RankedWin: Story = {
    args: {
        game: {
            ...base,
            matchmakingType: "Ranked",
            rankChange: {
                tierBefore: "Lore Seeker - 2",
                tierAfter: "Lore Seeker - 2",
                pointsBefore: 150,
                pointsAfter: 165,
                isMasterIllumineer: false,
            },
        },
        myUserId: "me-001",
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const RankedPromotion: Story = {
    args: {
        game: {
            ...base,
            matchmakingType: "Ranked",
            rankChange: {
                tierBefore: "Lore Seeker - 4",
                tierAfter: "Illuminary Adept - 1",
                pointsBefore: 295,
                pointsAfter: 5,
                isMasterIllumineer: false,
            },
        },
        myUserId: "me-001",
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};
