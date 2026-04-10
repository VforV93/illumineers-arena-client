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
    selected: string[]; // selected values; empty array = "all selected"
    onChange: (selected: string[]) => void;
    className?: string;
}

export const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({
    label,
    options,
    selected,
    onChange,
    className,
}) => {
    // If nothing selected explicitly, treat as "all"
    const allSelected = selected.length === 0 || selected.length === options.length;

    const handleToggle = (value: string) => {
        if (allSelected) {
            // Switching from "all" to just this one unchecked
            onChange(options.map((o) => o.value).filter((v) => v !== value));
        } else if (selected.includes(value)) {
            const next = selected.filter((v) => v !== value);
            // If nothing left, go back to "all"
            onChange(next.length === 0 ? [] : next);
        } else {
            const next = [...selected, value];
            // If all re-selected, normalize to "all" (empty array)
            onChange(next.length === options.length ? [] : next);
        }
    };

    const handleSelectAll = () => {
        onChange([]); // empty = all
    };

    // Display text for the trigger button
    const triggerText = allSelected
        ? `All ${label}`
        : selected.length === 1
          ? (options.find((o) => o.value === selected[0])?.label ?? selected[0])
          : `${selected.length} ${label}`;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className={`inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground hover:bg-muted/60 transition-colors ${className ?? ""}`}
                >
                    <span className="truncate max-w-[140px]">{triggerText}</span>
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
                    const isChecked = allSelected || selected.includes(opt.value);
                    return (
                        <label
                            key={opt.value}
                            className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/60 cursor-pointer text-sm"
                        >
                            <Checkbox
                                checked={isChecked}
                                onCheckedChange={() => handleToggle(opt.value)}
                            />
                            <span>{opt.label}</span>
                        </label>
                    );
                })}
            </PopoverContent>
        </Popover>
    );
};
