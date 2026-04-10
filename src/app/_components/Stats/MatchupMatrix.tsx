import React from "react";
import { Card, CardContent, CardHeader } from "@/app/_components/ui/card";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats";
import type { IMatchupMatrixData } from "@/app/_hooks/data/globalStats.types";

interface MatchupMatrixProps {
    data: IMatchupMatrixData;
    minGames: number;
    onMinGamesChange: (n: number) => void;
    /** "game" (default) or "match" — which win rate and count to display */
    level?: "game" | "match";
}

function winRateBg(wr: number, isMirror: boolean, meetsThreshold: boolean): string {
    if (!meetsThreshold) return "opacity-30 bg-transparent";
    if (isMirror) return "bg-indigo-500/30";
    if (wr >= 0.56) return "bg-green-600/40";
    if (wr >= 0.52) return "bg-green-500/25";
    if (wr >= 0.48) return "bg-slate-500/20";
    if (wr >= 0.44) return "bg-red-500/25";
    return "bg-red-600/40";
}

function fmtPct(wr: number): string {
    return `${(wr * 100).toFixed(1)}%`;
}

export const MatchupMatrix: React.FC<MatchupMatrixProps> = ({
    data,
    minGames,
    onMinGamesChange,
    level = "game",
}) => {
    const { colorPairs, cells } = data;

    // Compute max games for slider range
    const maxGames = cells.reduce((max, c) => {
        const g = level === "match" ? c.matches : c.games;
        return g > max ? g : max;
    }, 1);

    const cellFor = (row: string, col: string) =>
        cells.find((c) => c.rowColor === row && c.colColor === col);

    const countLabel = level === "match" ? "m" : "g";

    return (
        <Card>
            <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4 className="text-sm font-semibold text-foreground">
                            {level === "match" ? "Match" : "Game"} Matchup Matrix
                        </h4>
                        <p className="text-xs text-muted-foreground">
                            Row vs Column — row&apos;s win rate
                        </p>
                    </div>
                </div>
                {/* Min games slider */}
                <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                        Min {countLabel}:
                    </span>
                    <input
                        type="range"
                        min={1}
                        max={maxGames}
                        value={minGames}
                        onChange={(e) => onMinGamesChange(Number(e.target.value))}
                        className="flex-1 h-2.5 rounded-full appearance-none cursor-pointer bg-muted accent-primary"
                        aria-label="Minimum games filter"
                    />
                    <span className="text-xs font-medium text-foreground min-w-[24px] text-right">
                        {minGames}
                    </span>
                </div>
            </CardHeader>
            <CardContent>
                {colorPairs.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                        No matchup data available.
                    </p>
                ) : (
                    <>
                    <p className="text-xs text-muted-foreground mb-2 sm:hidden">Scroll horizontally to view full matrix</p>
                    <div className="overflow-x-auto relative">
                        <table className="text-xs border border-border/50">
                            <thead>
                                <tr className="border-b border-border/50">
                                    {/* Top-left corner: empty */}
                                    <th className="p-1.5 min-w-[48px] border-r border-border/50" />
                                    {colorPairs.map((col) => (
                                        <th key={col} className="p-1.5 text-center border-r border-border/50 last:border-r-0">
                                            <InkColorIcons
                                                colors={col}
                                                size="sm"
                                                className="flex items-center justify-center gap-0.5"
                                            />
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {colorPairs.map((row) => (
                                    <tr key={row} className="border-b border-border/50 last:border-b-0">
                                        {/* Row header */}
                                        <td className="p-1.5 pr-2 border-r border-border/50">
                                            <InkColorIcons
                                                colors={row}
                                                size="sm"
                                                className="flex items-center gap-0.5"
                                            />
                                        </td>
                                        {colorPairs.map((col) => {
                                            const cell = cellFor(row, col);
                                            const count = cell
                                                ? level === "match"
                                                    ? cell.matches
                                                    : cell.games
                                                : 0;
                                            const wr = cell
                                                ? level === "match"
                                                    ? (cell.matchWinRate ?? 0)
                                                    : cell.winRate
                                                : 0;
                                            const meetsThreshold = count >= minGames;
                                            const isMirror = cell?.isMirror ?? row === col;
                                            const bgClass = winRateBg(wr, isMirror, meetsThreshold);

                                            // Build tooltip
                                            let titleText = "";
                                            if (isMirror) {
                                                titleText =
                                                    "Starting player win rate in mirror matches";
                                            } else if (cell && cell.otpWinRate != null) {
                                                titleText = `On play: ${fmtPct(cell.otpWinRate)}, On draw: ${fmtPct(cell.otdWinRate ?? 0)}`;
                                            } else {
                                                titleText = `${count}${countLabel} played`;
                                            }

                                            return (
                                                <td
                                                    key={col}
                                                    className={`p-1.5 text-center transition-opacity border-r border-border/50 last:border-r-0 ${bgClass}`}
                                                    title={titleText}
                                                >
                                                    {count > 0 ? (
                                                        <>
                                                            <div className="font-semibold leading-none">
                                                                {fmtPct(wr)}
                                                            </div>
                                                            <div className="text-muted-foreground leading-none mt-0.5">
                                                                {count}
                                                                {countLabel}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <span className="text-muted-foreground/40">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
};
