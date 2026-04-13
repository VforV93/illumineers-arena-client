import { describe, it, expect } from "vitest";
import { formatCsvCell, formatCsvRow } from "./csvExport";

describe("formatCsvRow", () => {
    it("quotes string cells with commas and keeps numeric columns aligned", () => {
        const row = formatCsvRow(["Amber,Steel", 3, 1, 0, 0, "33.3%"]);
        expect(row).toBe('"Amber,Steel",3,1,0,0,33.3%');
    });

    it("escapes double quotes in string cells", () => {
        expect(formatCsvCell('say "hi"')).toBe('"say ""hi"""');
    });

    it("strips leading formula characters from strings", () => {
        expect(formatCsvCell("=1+1")).toBe("1+1");
    });

    it("renders finite numbers without quoting", () => {
        expect(formatCsvCell(42)).toBe("42");
    });

    it("renders non-finite numbers as empty string", () => {
        expect(formatCsvCell(Number.NaN)).toBe("");
        expect(formatCsvCell(Number.POSITIVE_INFINITY)).toBe("");
    });
});
