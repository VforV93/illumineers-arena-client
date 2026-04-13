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

// ---------------------------------------------------------------------------
// Ink colors
// ---------------------------------------------------------------------------

/** Hex color for each Lorcana ink. Used for chart bars and CSS backgrounds. */
export const INK_HEX: Record<string, string> = {
    amber: "#d4a040",
    amethyst: "#7b3f9e",
    emerald: "#1a8a4a",
    ruby: "#c03030",
    sapphire: "#2060c0",
    steel: "#7a7a7a",
};

/**
 * Returns a CSS `background` value for a slash-separated ink key.
 * Single ink → solid color; dual ink → left/right linear-gradient.
 * e.g. "amethyst/steel" → "linear-gradient(to right, #7b3f9e 50%, #7a7a7a 50%)"
 */
export function inkKeyBackground(inkKey: string): string {
    const parts = inkKey.split("/");
    if (parts.length === 1) {
        return INK_HEX[parts[0]] ?? "#555";
    }
    const c1 = INK_HEX[parts[0]] ?? "#555";
    const c2 = INK_HEX[parts[1]] ?? "#555";
    return `linear-gradient(to right, ${c1} 50%, ${c2} 50%)`;
}

/**
 * Capitalizes a slash-separated ink key for display.
 * e.g. "amethyst/steel" → "Amethyst/Steel"
 */
export function inkKeyLabel(inkKey: string): string {
    return inkKey
        .split("/")
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join("/");
}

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
