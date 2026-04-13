import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { MatchupMatrix } from "./MatchupMatrix";
import type { IMatchupMatrixData, IMatrixCell } from "@/app/_hooks/data/globalStats.types";

const meta: Meta<typeof MatchupMatrix> = {
    title: "Stats/MatchupMatrix",
    component: MatchupMatrix,
    parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof MatchupMatrix>;

// ---------------------------------------------------------------------------
// Fixture data helpers
// ---------------------------------------------------------------------------

function cell(
    rowColor: string,
    colColor: string,
    games: number,
    winRate: number,
    otpWinRate: number | null,
    otdWinRate: number | null,
    matches = 0,
    matchWinRate: number | null = null
): IMatrixCell {
    return {
        rowColor,
        colColor,
        games,
        winRate,
        otpWinRate,
        otdWinRate,
        isMirror: rowColor === colColor,
        matches,
        matchWinRate,
        matchOtpWinRate: matchWinRate != null ? matchWinRate + 0.03 : null,
        matchOtdWinRate: matchWinRate != null ? matchWinRate - 0.03 : null,
    };
}

const PAIRS = ["amber/steel", "amethyst/ruby", "emerald/sapphire"] as const;

/** 3×3 matrix fixture with OTP/OTD data and Bo3 match data */
const MATRIX_3X3: IMatchupMatrixData = {
    colorPairs: [...PAIRS],
    cells: [
        // amber/steel vs amber/steel (mirror)
        cell("amber/steel", "amber/steel", 42, 0.55, 0.55, null, 18, 0.56),
        // amber/steel vs amethyst/ruby
        cell("amber/steel", "amethyst/ruby", 120, 0.58, 0.62, 0.54, 45, 0.57),
        // amber/steel vs emerald/sapphire
        cell("amber/steel", "emerald/sapphire", 88, 0.44, 0.47, 0.41, 32, 0.45),

        // amethyst/ruby vs amber/steel
        cell("amethyst/ruby", "amber/steel", 120, 0.42, 0.38, 0.46, 45, 0.43),
        // amethyst/ruby vs amethyst/ruby (mirror)
        cell("amethyst/ruby", "amethyst/ruby", 35, 0.52, 0.52, null, 14, 0.50),
        // amethyst/ruby vs emerald/sapphire
        cell("amethyst/ruby", "emerald/sapphire", 76, 0.53, 0.57, 0.49, 28, 0.54),

        // emerald/sapphire vs amber/steel
        cell("emerald/sapphire", "amber/steel", 88, 0.56, 0.53, 0.59, 32, 0.55),
        // emerald/sapphire vs amethyst/ruby
        cell("emerald/sapphire", "amethyst/ruby", 76, 0.47, 0.43, 0.51, 28, 0.46),
        // emerald/sapphire vs emerald/sapphire (mirror)
        cell("emerald/sapphire", "emerald/sapphire", 28, 0.5, 0.5, null, 10, 0.50),
    ],
};

/** Sparse fixture — one pair has no data against another */
const MATRIX_SPARSE: IMatchupMatrixData = {
    colorPairs: ["amber/steel", "ruby/sapphire"],
    cells: [
        cell("amber/steel", "amber/steel", 12, 0.58, 0.58, null),
        cell("amber/steel", "ruby/sapphire", 0, 0, null, null),
        cell("ruby/sapphire", "amber/steel", 0, 0, null, null),
        cell("ruby/sapphire", "ruby/sapphire", 8, 0.50, 0.50, null),
    ],
};

// ---------------------------------------------------------------------------
// Wrapper with interactive min-games slider
// ---------------------------------------------------------------------------

function Wrapper({ data, level }: { data: IMatchupMatrixData; level?: "game" | "match" }) {
    const [minGames, setMinGames] = useState(1);
    return (
        <div className="max-w-2xl">
            <MatchupMatrix
                data={data}
                minGames={minGames}
                onMinGamesChange={setMinGames}
                level={level}
            />
        </div>
    );
}

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

export const GameLevel: Story = {
    name: "Game level (3×3)",
    render: () => <Wrapper data={MATRIX_3X3} level="game" />,
};

export const MatchLevel: Story = {
    name: "Match level (3×3, Bo3)",
    render: () => <Wrapper data={MATRIX_3X3} level="match" />,
};

export const Sparse: Story = {
    name: "Sparse data (cells with no games)",
    render: () => <Wrapper data={MATRIX_SPARSE} />,
};

export const Empty: Story = {
    name: "Empty (no color pairs)",
    render: () => (
        <MatchupMatrix
            data={{ colorPairs: [], cells: [] }}
            minGames={1}
            onMinGamesChange={() => {}}
        />
    ),
};
