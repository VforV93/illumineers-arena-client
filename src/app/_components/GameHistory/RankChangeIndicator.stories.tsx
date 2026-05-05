import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { RankChangeIndicator } from "./RankChangeIndicator";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

type RankChange = NonNullable<IMyGameRecord["rankChange"]>;

const meta: Meta<{ rankChange: RankChange }> = {
    title: "Account/RankChangeIndicator",
    component: RankChangeIndicator,
    parameters: { layout: "centered" },
};

export default meta;

type Story = StoryObj<{ rankChange: RankChange }>;

const renderIndicator = (rankChange: RankChange) => (
    <div className="p-4 bg-background rounded-lg">
        <RankChangeIndicator rankChange={rankChange} />
    </div>
);

/** Normal — same tier, no tier change, just points moving up */
export const Default: Story = {
    render: () =>
        renderIndicator({
            tierBefore: "Glimmer Caller - 2",
            tierAfter: "Glimmer Caller - 2",
            pointsBefore: 230,
            pointsAfter: 240,
            isMasterIllumineer: false,
        }),
};

/** Promotion — tier name changes upward, pointsAfter shown in emerald */
export const Promotion: Story = {
    render: () =>
        renderIndicator({
            tierBefore: "Glimmer Caller - 4",
            tierAfter: "Lore Seeker - 1",
            pointsBefore: 290,
            pointsAfter: 10,
            isMasterIllumineer: false,
        }),
};

/** Demotion — tier name changes downward, pointsAfter shown in rose */
export const Demotion: Story = {
    render: () =>
        renderIndicator({
            tierBefore: "Lore Seeker - 1",
            tierAfter: "Glimmer Caller - 4",
            pointsBefore: 10,
            pointsAfter: 290,
            isMasterIllumineer: false,
        }),
};

/** Master Illumineer — rank improved (lower number is better), shown in amber */
export const MasterIllumineerRankImproved: Story = {
    render: () =>
        renderIndicator({
            tierAfter: "Master Illumineer",
            isMasterIllumineer: true,
            masterRankBefore: 5,
            masterRankAfter: 3,
        }),
};

/** Master Illumineer — rank got worse (higher number), shown in rose */
export const MasterIllumineerRankWorse: Story = {
    render: () =>
        renderIndicator({
            tierAfter: "Master Illumineer",
            isMasterIllumineer: true,
            masterRankBefore: 3,
            masterRankAfter: 5,
        }),
};

/** Master Illumineer — rank unchanged, shown in muted */
export const MasterIllumineerRankSame: Story = {
    render: () =>
        renderIndicator({
            tierAfter: "Master Illumineer",
            isMasterIllumineer: true,
            masterRankBefore: 4,
            masterRankAfter: 4,
        }),
};

/** Master Illumineer — no rank data (only badge + label) */
export const MasterIllumineerNoRankData: Story = {
    render: () =>
        renderIndicator({
            tierAfter: "Master Illumineer",
            isMasterIllumineer: true,
        }),
};

/** Renders nothing when rankChange is undefined */
export const NotRanked: Story = {
    render: () => (
        <div className="p-4 bg-background rounded-lg text-sm text-muted-foreground">
            (nothing rendered — rankChange is undefined)
            <RankChangeIndicator rankChange={undefined} />
        </div>
    ),
};
