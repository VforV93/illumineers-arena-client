/** Escapes a string value for safe CSV cell output (handles commas, quotes, formula injection). */
function csvSafe(value: string): string {
    let safe = value.replace(/^[=+\-@\t\r]+/, "");
    if (/[,"\n\r]/.test(safe)) {
        safe = `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}

/**
 * Formats one CSV cell: finite numbers as plain literals; strings escaped via the same rules as `csvSafe`.
 * Use `formatCsvRow` for full rows so user-derived and numeric fields share one path.
 */
export function formatCsvCell(value: string | number): string {
    if (typeof value === "number") {
        return Number.isFinite(value) ? String(value) : "";
    }
    return csvSafe(value);
}

/** Joins cells into one CSV line (every value runs through `formatCsvCell`). */
export function formatCsvRow(cells: Array<string | number>): string {
    return cells.map(formatCsvCell).join(",");
}

/** Joins lines with newlines and triggers a browser download as UTF-8 CSV. */
export function downloadCsvLines(lines: string[], filename: string): void {
    const csv = lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
