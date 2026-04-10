import React, { useMemo, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { Card, CardContent, CardHeader } from "@/app/_components/ui/card";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats";
import { ToggleButtonGroup } from "@/app/_components/ui/ToggleButtonGroup";
import type { IMatchupMatrixData, IMatrixCell } from "@/app/_hooks/data/globalStats.types";

type ViewMode = "total" | "otp" | "otd";

interface MatchupMatrixProps {
    data: IMatchupMatrixData;
    minGames: number;
    onMinGamesChange: (n: number) => void;
    /** "game" (default) or "match" — which win rate and count to display */
    level?: "game" | "match";
}

// ---------------------------------------------------------------------------
// Pure helpers (module-level — no closure over component state)
// ---------------------------------------------------------------------------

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

/** Selects the win rate from a matrix cell for the given view mode and level. */
function getWinRate(cell: IMatrixCell, viewMode: ViewMode, level: "game" | "match"): number {
    if (level === "match") {
        switch (viewMode) {
            case "otp": return cell.matchOtpWinRate ?? 0;
            case "otd": return cell.matchOtdWinRate ?? 0;
            default:    return cell.matchWinRate ?? 0;
        }
    }
    switch (viewMode) {
        case "otp": return cell.otpWinRate ?? 0;
        case "otd": return cell.otdWinRate ?? 0;
        default:    return cell.winRate;
    }
}

const VIEW_MODE_OPTIONS = ["total", "otp", "otd"] as const;
const VIEW_MODE_LABELS: Record<string, string> = {
    total: "Total",
    otp: "OTP",
    otd: "OTD",
};

// ---------------------------------------------------------------------------
// Tooltip sub-components
// ---------------------------------------------------------------------------

function MirrorTooltipBody({ count, countLabel }: { count: number; countLabel: string }) {
    return (
        <p className="text-xs text-muted-foreground">
            Mirror match — {count}{countLabel} played
        </p>
    );
}

interface CellTooltipBodyProps {
    cell: IMatrixCell;
    count: number;
    countLabel: string;
    level: "game" | "match";
}

function CellTooltipBody({ cell, count, countLabel, level }: CellTooltipBodyProps) {
    const otpRate = level === "match" ? cell.matchOtpWinRate : cell.otpWinRate;
    const otdRate = level === "match" ? cell.matchOtdWinRate : cell.otdWinRate;
    const totalRate = level === "match" ? (cell.matchWinRate ?? 0) : cell.winRate;
    return (
        <div className="text-xs text-foreground leading-relaxed">
            {otpRate != null ? (
                <>
                    <div>On play: <span className="font-bold">{fmtPct(otpRate)}</span></div>
                    <div>On draw: <span className="font-bold">{fmtPct(otdRate ?? 0)}</span></div>
                </>
            ) : (
                <div className="font-bold">{fmtPct(totalRate)}</div>
            )}
            <div className="text-[10px] text-muted-foreground mt-0.5">
                {count}{countLabel} played
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export const MatchupMatrix: React.FC<MatchupMatrixProps> = ({
    data,
    minGames,
    onMinGamesChange,
    level = "game",
}) => {
    const { colorPairs, cells } = data;
    const [viewMode, setViewMode] = useState<ViewMode>("total");
    const viewModeSet = useMemo(() => new Set([viewMode]), [viewMode]);

    // Tooltip state
    const [hoveredCell, setHoveredCell] = useState<{ row: string; col: string } | null>(null);
    const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const cellRefs = useRef<Map<string, HTMLTableCellElement>>(new Map());

    const handleCellEnter = useCallback((row: string, col: string) => {
        const key = `${row}|${col}`;
        const el = cellRefs.current.get(key);
        if (el) {
            const rect = el.getBoundingClientRect();
            setTooltipPos({
                top: rect.top + window.scrollY,
                left: rect.left + rect.width / 2,
            });
        }
        setHoveredCell({ row, col });
    }, []);

    const handleCellLeave = useCallback(() => {
        setHoveredCell(null);
    }, []);

    // Compute max games for slider range
    const maxGames = cells.reduce((max, c) => {
        const g = level === "match" ? c.matches : c.games;
        return g > max ? g : max;
    }, 1);

    const cellFor = (row: string, col: string) =>
        cells.find((c) => c.rowColor === row && c.colColor === col);

    const countLabel = level === "match" ? "m" : "g";

    // Tooltip data for hovered cell (derived, no memo needed — trivial lookup)
    const hoveredCellData = hoveredCell ? cellFor(hoveredCell.row, hoveredCell.col) : null;
    const hoveredCount = hoveredCellData
        ? (level === "match" ? hoveredCellData.matches : hoveredCellData.games)
        : 0;

    return (
        <>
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
                    {/* Total | OTP | OTD toggle */}
                    <ToggleButtonGroup
                        options={VIEW_MODE_OPTIONS}
                        selected={viewModeSet}
                        onToggle={(v) => setViewMode(v as ViewMode)}
                        renderLabel={(v) => VIEW_MODE_LABELS[v] ?? v}
                        size="xs"
                    />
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
                    <div className="overflow-x-auto relative flex justify-center">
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
                                            const wr = cell ? getWinRate(cell, viewMode, level) : 0;
                                            const meetsThreshold = count >= minGames;
                                            const isMirror = cell?.isMirror ?? row === col;
                                            const bgClass = winRateBg(wr, isMirror, meetsThreshold);
                                            const cellKey = `${row}|${col}`;

                                            return (
                                                <td
                                                    key={col}
                                                    ref={(el) => { if (el) cellRefs.current.set(cellKey, el); }}
                                                    className={`p-1.5 text-center transition-opacity border-r border-border/50 last:border-r-0 ${bgClass}`}
                                                    onMouseEnter={() => handleCellEnter(row, col)}
                                                    onMouseLeave={handleCellLeave}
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

        {/* Tooltip — portal to escape overflow */}
        {hoveredCellData && hoveredCount > 0 && typeof document !== "undefined" &&
            createPortal(
                <div
                    className="fixed pointer-events-none"
                    style={{
                        top: tooltipPos.top - 8,
                        left: tooltipPos.left,
                        transform: "translate(-50%, -100%)",
                        zIndex: 99999,
                    }}
                >
                    <div className="bg-popover border border-border rounded-md shadow-lg px-3 py-2 min-w-[120px]">
                        {hoveredCellData.isMirror ? (
                            <MirrorTooltipBody count={hoveredCount} countLabel={countLabel} />
                        ) : (
                            <CellTooltipBody
                                cell={hoveredCellData}
                                count={hoveredCount}
                                countLabel={countLabel}
                                level={level}
                            />
                        )}
                    </div>
                </div>,
                document.body
            )
        }
        </>
    );
};
