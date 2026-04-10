"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/app/_components/ui/popover";
import { Checkbox } from "@/app/_components/ui/checkbox";

export interface MultiSelectOption {
    value: string;
    label: string;
}

interface MultiSelectFilterProps {
    label: string;
    options: MultiSelectOption[];
    /**
     * Currently selected values.
     * - `null`  → "All / no filter" (every option appears checked)
     * - `[]`    → explicitly nothing selected (no option appears checked)
     * - `[...]` → a specific subset is selected
     */
    selected: string[] | null;
    onChange: (selected: string[] | null) => void;
    /** Optional renderer for option labels in the dropdown list. Defaults to `opt.label`. */
    renderOptionLabel?: (option: MultiSelectOption) => React.ReactNode;
    /**
     * Optional renderer for the trigger button label when exactly one option is selected.
     * Falls back to plain `opt.label` text when not provided.
     */
    renderTriggerLabel?: (option: MultiSelectOption) => React.ReactNode;
    className?: string;
}

export const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({
    label,
    options,
    selected,
    onChange,
    renderOptionLabel,
    renderTriggerLabel,
    className,
}) => {
    // null OR every option individually checked → "All" state
    const allSelected = selected === null || selected.length === options.length;

    const handleToggle = (value: string) => {
        if (allSelected) {
            // All currently shown as checked → uncheck just this one
            onChange(options.map((o) => o.value).filter((v) => v !== value));
        } else if (selected!.includes(value)) {
            const next = selected!.filter((v) => v !== value);
            // Deselecting the last item → stay explicitly empty ([] not null)
            onChange(next);
        } else {
            const next = [...selected!, value];
            // If all options are now checked, normalise to null ("All")
            onChange(next.length === options.length ? null : next);
        }
    };

    const handleSelectAll = () => {
        if (allSelected) {
            // Currently all checked → deselect all (explicitly nothing)
            onChange([]);
        } else {
            // Currently partial or none → select all
            onChange(null);
        }
    };

    // Trigger label — can be a rich node (e.g. FormatBadge) or plain text
    const singleOption =
        !allSelected && selected!.length === 1
            ? options.find((o) => o.value === selected![0])
            : undefined;

    const triggerContent: React.ReactNode = allSelected
        ? `All ${label}`
        : singleOption
          ? (renderTriggerLabel ? renderTriggerLabel(singleOption) : singleOption.label)
          : `${selected!.length} ${label}`;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className={`inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground hover:bg-muted/60 transition-colors ${className ?? ""}`}
                >
                    <span className="truncate max-w-[140px] flex items-center">{triggerContent}</span>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56 p-2 z-[1999]">
                {/* Select All option */}
                <label className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/60 cursor-pointer text-sm">
                    <Checkbox
                        checked={allSelected}
                        onCheckedChange={handleSelectAll}
                    />
                    <span className="font-medium">All {label}</span>
                </label>
                <div className="my-1 border-t border-border" />
                {/* Individual options */}
                {options.map((opt) => {
                    const isChecked = allSelected || selected!.includes(opt.value);
                    return (
                        <label
                            key={opt.value}
                            className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/60 cursor-pointer text-sm"
                        >
                            <Checkbox
                                checked={isChecked}
                                onCheckedChange={() => handleToggle(opt.value)}
                            />
                            {renderOptionLabel ? renderOptionLabel(opt) : <span>{opt.label}</span>}
                        </label>
                    );
                })}
            </PopoverContent>
        </Popover>
    );
};
