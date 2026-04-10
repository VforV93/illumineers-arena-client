/**
 * Shared color constants for stats visualizations.
 *
 * CSS-variable versions (`var(--stat-win)` etc.) are defined in globals.css.
 * Use `CHART_FILL` for recharts `fill` / `stroke` props (which need raw strings).
 * Use `TEXT_CLASS` / `BG_CLASS` for Tailwind class-based styling.
 */

/** Raw CSS-variable references for recharts fill/stroke props. */
export const CHART_FILL = {
    win: "var(--stat-win)",
    loss: "var(--stat-loss)",
    draw: "var(--stat-draw)",
} as const;

/** Tailwind text color classes for inline result indicators. */
export const RESULT_TEXT_CLASS = {
    win: "text-green-400",
    loss: "text-red-400",
    draw: "text-gray-400",
} as const;

/** Tailwind background classes for solid badges / dots. */
export const RESULT_BG_CLASS = {
    win: "bg-green-500",
    loss: "bg-red-500",
    draw: "bg-gray-500",
} as const;

/** Recharts series palette for radar / multi-line charts. */
export const SERIES_COLORS = [
    "var(--chart-1, #3b82f6)",
    "var(--chart-4, #f59e0b)",
    "#10b981",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
] as const;
