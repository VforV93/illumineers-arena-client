import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { DeckSummaryDialog } from "./DeckSummaryDialog";

const meta: Meta<typeof DeckSummaryDialog> = {
    title: "Account/DeckSummaryDialog",
    component: DeckSummaryDialog,
    parameters: { layout: "centered" },
};

export default meta;

type Story = StoryObj<typeof DeckSummaryDialog>;

// In Storybook (no auth session) the deck query is disabled, so the dialog
// renders its "Deck no longer available" empty state. Useful for verifying
// layout, header actions, and close behaviour without a running backend.
function Trigger(props: { deckId: string | null; opponentName: string }) {
    const [deckId, setDeckId] = useState<string | null>(props.deckId);
    return (
        <div className="flex flex-col items-center gap-4">
            <button
                type="button"
                onClick={() => setDeckId("deck-demo-001")}
                className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm"
            >
                View Deck
            </button>
            <DeckSummaryDialog
                deckId={deckId}
                opponentName={props.opponentName}
                onClose={() => setDeckId(null)}
            />
        </div>
    );
}

export const Closed: Story = {
    render: () => <Trigger deckId={null} opponentName="Opponent" />,
};

export const Open: Story = {
    render: () => <Trigger deckId="deck-demo-001" opponentName="Silverquill" />,
};

export const LongOpponentName: Story = {
    render: () => (
        <Trigger
            deckId="deck-demo-002"
            opponentName="VeryLongOpponentUsernameToTestTruncation"
        />
    ),
};
