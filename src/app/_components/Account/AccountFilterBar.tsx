"use client";

import React from "react";
import { Filter } from "lucide-react";
import { Checkbox } from "@/app/_components/ui/checkbox";
import { DateRangeFilter } from "./DateRangeFilter";
import { MultiSelectFilter } from "@/app/_components/ui/MultiSelectFilter";
import type { MultiSelectOption } from "@/app/_components/ui/MultiSelectFilter";

interface AccountFilterBarProps {
    setOptions: MultiSelectOption[];
    queueOptions: MultiSelectOption[];
    formatOptions: MultiSelectOption[];
    modeOptions: MultiSelectOption[];
    selectedSets: string[];
    selectedQueues: string[];
    selectedFormats: string[];
    selectedModes: string[];
    startDate: string | undefined;
    endDate: string | undefined;
    onSetsChange: (v: string[]) => void;
    onQueuesChange: (v: string[]) => void;
    onFormatsChange: (v: string[]) => void;
    onModesChange: (v: string[]) => void;
    onDateChange: (start: string | undefined, end: string | undefined) => void;
    showBo3Checkbox: boolean;
    includeBo3InStats: boolean;
    onIncludeBo3Change: (v: boolean) => void;
}

export const AccountFilterBar: React.FC<AccountFilterBarProps> = ({
    setOptions,
    queueOptions,
    formatOptions,
    modeOptions,
    selectedSets,
    selectedQueues,
    selectedFormats,
    selectedModes,
    startDate,
    endDate,
    onSetsChange,
    onQueuesChange,
    onFormatsChange,
    onModesChange,
    onDateChange,
    showBo3Checkbox,
    includeBo3InStats,
    onIncludeBo3Change,
}) => {
    const hasAnyOptions =
        setOptions.length > 0 ||
        queueOptions.length > 0 ||
        formatOptions.length > 0 ||
        modeOptions.length > 0;

    if (!hasAnyOptions) return null;

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Filter className="w-3 h-3" />
                Filter:
            </span>
            {setOptions.length > 0 && (
                <MultiSelectFilter
                    label="Sets"
                    options={setOptions}
                    selected={selectedSets}
                    onChange={onSetsChange}
                />
            )}
            {queueOptions.length > 0 && (
                <MultiSelectFilter
                    label="Queues"
                    options={queueOptions}
                    selected={selectedQueues}
                    onChange={onQueuesChange}
                />
            )}
            {formatOptions.length > 0 && (
                <MultiSelectFilter
                    label="Formats"
                    options={formatOptions}
                    selected={selectedFormats}
                    onChange={onFormatsChange}
                />
            )}
            {modeOptions.length > 0 && (
                <MultiSelectFilter
                    label="Modes"
                    options={modeOptions}
                    selected={selectedModes}
                    onChange={onModesChange}
                />
            )}
            <DateRangeFilter
                startDate={startDate}
                endDate={endDate}
                onChange={onDateChange}
            />
            {showBo3Checkbox && (
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer select-none ml-1">
                    <Checkbox
                        checked={includeBo3InStats}
                        onCheckedChange={(checked) => onIncludeBo3Change(checked === true)}
                        className="h-3.5 w-3.5"
                    />
                    <span>Include Bo3 games in stats</span>
                </label>
            )}
        </div>
    );
};
