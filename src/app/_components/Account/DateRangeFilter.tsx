"use client";

import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/app/_components/ui/popover";

interface DateRangeFilterProps {
    startDate: string | undefined;
    endDate: string | undefined;
    onChange: (startDate: string | undefined, endDate: string | undefined) => void;
}

const PRESETS = [
    { label: "All Time", days: 0 },
    { label: "Last 7 Days", days: 7 },
    { label: "Last 30 Days", days: 30 },
    { label: "Last 3 Months", days: 90 },
];

function isoToDateInput(iso: string | undefined): string {
    if (!iso) return "";
    // Extract YYYY-MM-DD from ISO string
    return iso.slice(0, 10);
}

function dateInputToIso(dateStr: string, endOfDay = false): string | undefined {
    if (!dateStr) return undefined;
    // dateStr is "YYYY-MM-DD"
    if (endOfDay) {
        return `${dateStr}T23:59:59.999Z`;
    }
    return `${dateStr}T00:00:00.000Z`;
}

function formatLabel(startDate: string | undefined, endDate: string | undefined): string {
    if (!startDate && !endDate) return "All Time";
    const from = startDate ? startDate.slice(0, 10) : "";
    const to = endDate ? endDate.slice(0, 10) : "";
    if (from && to) return `${from} — ${to}`;
    if (from) return `From ${from}`;
    if (to) return `Until ${to}`;
    return "All Time";
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
    startDate,
    endDate,
    onChange,
}) => {
    const [localFrom, setLocalFrom] = useState(isoToDateInput(startDate));
    const [localTo, setLocalTo] = useState(isoToDateInput(endDate));

    // Keep local inputs in sync when the parent resets the dates externally
    // (e.g. a "clear all filters" action in the parent).
    useEffect(() => {
        setLocalFrom(isoToDateInput(startDate));
    }, [startDate]);

    useEffect(() => {
        setLocalTo(isoToDateInput(endDate));
    }, [endDate]);

    const handlePreset = (days: number) => {
        if (days === 0) {
            onChange(undefined, undefined);
            setLocalFrom("");
            setLocalTo("");
        } else {
            const start = new Date(Date.now() - days * 86400000).toISOString();
            onChange(start, undefined);
            setLocalFrom(start.slice(0, 10));
            setLocalTo("");
        }
    };

    const handleApplyCustom = () => {
        const from = dateInputToIso(localFrom);
        const to = dateInputToIso(localTo, true);
        onChange(from, to);
    };

    // Determine which preset is currently active (if any)
    const activePreset = (!startDate && !endDate) ? 0 : PRESETS.find((p) => {
        if (p.days === 0) return false;
        if (!startDate) return false;
        const expected = new Date(Date.now() - p.days * 86400000);
        const actual = new Date(startDate);
        // Allow ~1 hour tolerance for preset matching
        return Math.abs(expected.getTime() - actual.getTime()) < 3600000 && !endDate;
    })?.days ?? -1;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground hover:bg-muted/60 transition-colors"
                >
                    <Calendar className="w-3.5 h-3.5 opacity-60" />
                    <span className="truncate max-w-[160px]">{formatLabel(startDate, endDate)}</span>
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-3 z-[1999]">
                {/* Presets */}
                <div className="flex flex-col gap-1 mb-3">
                    <span className="text-xs font-medium text-muted-foreground mb-1">Quick select</span>
                    {PRESETS.map((p) => (
                        <button
                            key={p.days}
                            type="button"
                            onClick={() => handlePreset(p.days)}
                            className={`text-left text-sm px-2 py-1 rounded hover:bg-muted/60 transition-colors ${
                                activePreset === p.days ? "bg-primary/10 text-primary font-medium" : "text-foreground"
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                {/* Divider */}
                <div className="border-t border-border my-2" />

                {/* Custom date range */}
                <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-muted-foreground">Custom range</span>
                    <div className="flex items-center gap-2">
                        <label className="flex flex-col gap-1 flex-1">
                            <span className="text-xs text-muted-foreground">From</span>
                            <input
                                type="date"
                                value={localFrom}
                                onChange={(e) => setLocalFrom(e.target.value)}
                                className="h-8 rounded-md border border-border bg-background px-2 text-sm text-foreground"
                            />
                        </label>
                        <label className="flex flex-col gap-1 flex-1">
                            <span className="text-xs text-muted-foreground">To</span>
                            <input
                                type="date"
                                value={localTo}
                                onChange={(e) => setLocalTo(e.target.value)}
                                className="h-8 rounded-md border border-border bg-background px-2 text-sm text-foreground"
                            />
                        </label>
                    </div>
                    <button
                        type="button"
                        onClick={handleApplyCustom}
                        className="mt-1 h-7 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                    >
                        Apply
                    </button>
                </div>
            </PopoverContent>
        </Popover>
    );
};
