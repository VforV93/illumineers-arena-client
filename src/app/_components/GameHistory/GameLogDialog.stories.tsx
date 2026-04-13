import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { GameLogDialog } from "./GameLogDialog";

const meta: Meta<typeof GameLogDialog> = {
    title: "Account/GameLogDialog",
    component: GameLogDialog,
    parameters: { layout: "centered" },
};

export default meta;

type Story = StoryObj<typeof GameLogDialog>;

// In Storybook (no auth session) the query is disabled, so the dialog renders
// its empty-state message. Useful for verifying layout and close behaviour.
function Trigger(props: { gameId: string | null }) {
    const [gameId, setGameId] = useState<string | null>(props.gameId);
    return (
        <div className="flex flex-col items-center gap-4">
            <button
                type="button"
                onClick={() => setGameId("game-demo-001")}
                className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm"
            >
                Open Game Log
            </button>
            <GameLogDialog gameId={gameId} onClose={() => setGameId(null)} />
        </div>
    );
}

export const Closed: Story = {
    render: () => <Trigger gameId={null} />,
};

export const Open: Story = {
    render: () => <Trigger gameId="game-demo-001" />,
};
