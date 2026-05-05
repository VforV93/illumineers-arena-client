import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { GameHistoryRow } from "./GameHistoryRow";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

const base: IMyGameRecord = {
    gameId: "game-001",
    matchId: "match-001",
    sequenceNumber: 1,
    gameFormat: "core",
    gamesToWinMode: "bestOfOne",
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
        username: "Opponent",
        role: "Common",
        avatar: undefined,
    },
    turnNumber: 12,
    durationMs: 15 * 60 * 1000,
    startedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    setId: "set11",
};

const meta: Meta<typeof GameHistoryRow> = {
    title: "Account/GameHistoryRow",
    component: GameHistoryRow,
    parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj<typeof GameHistoryRow>;

export const Win: Story = {
    args: { game: base, onViewLog: () => {}, onViewDeck: () => {} },
};

export const Loss: Story = {
    args: {
        game: { ...base, result: "loss", myLore: 8, opponentLore: 20 },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const Draw: Story = {
    args: {
        game: { ...base, result: "draw", myLore: 20, opponentLore: 20 },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const OnTheDraw: Story = {
    args: { game: { ...base, wasOtp: false }, onViewLog: () => {}, onViewDeck: () => {} },
};

export const BotOpponent: Story = {
    args: {
        game: { ...base, matchmakingType: "Bot", opponentSnapshot: { ...base.opponentSnapshot, username: "BotAI" } },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const NoColors: Story = {
    args: {
        game: { ...base, myDeckColors: undefined, opponentDeckColors: undefined },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const ListOfGames: Story = {
    render: () => (
        <div className="w-full max-w-2xl border border-border rounded-lg">
            <GameHistoryRow game={base} onViewLog={() => {}} onViewDeck={() => {}} />
            <GameHistoryRow game={{ ...base, gameId: "g2", result: "loss", myLore: 5, opponentLore: 20, wasOtp: false }} onViewLog={() => {}} onViewDeck={() => {}} />
            <GameHistoryRow game={{ ...base, gameId: "g3", result: "draw", myLore: 20, opponentLore: 20 }} onViewLog={() => {}} onViewDeck={() => {}} />
        </div>
    ),
};

export const RankedWin: Story = {
    args: {
        game: {
            ...base,
            matchmakingType: "Ranked",
            rankChange: {
                tierBefore: "Glimmer Caller - 2",
                tierAfter: "Glimmer Caller - 2",
                pointsBefore: 230,
                pointsAfter: 240,
                isMasterIllumineer: false,
            },
        },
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
                tierBefore: "Glimmer Caller - 4",
                tierAfter: "Lore Seeker - 1",
                pointsBefore: 290,
                pointsAfter: 10,
                isMasterIllumineer: false,
            },
        },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const RankedDemotion: Story = {
    args: {
        game: {
            ...base,
            result: "loss",
            myLore: 8,
            opponentLore: 20,
            matchmakingType: "Ranked",
            rankChange: {
                tierBefore: "Lore Seeker - 1",
                tierAfter: "Glimmer Caller - 4",
                pointsBefore: 10,
                pointsAfter: 290,
                isMasterIllumineer: false,
            },
        },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};

export const RankedMasterIllumineer: Story = {
    args: {
        game: {
            ...base,
            matchmakingType: "Ranked",
            rankChange: {
                tierAfter: "Master Illumineer",
                isMasterIllumineer: true,
                masterRankBefore: 5,
                masterRankAfter: 3,
            },
        },
        onViewLog: () => {},
        onViewDeck: () => {},
    },
};
