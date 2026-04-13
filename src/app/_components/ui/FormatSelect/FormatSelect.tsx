'use client';

import React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../select';
import { FormatBadge } from '@/app/_components/ui/badge';
import type { LorcanaGameFormat } from '@/app/_constants/constants';

interface FormatSelectOption {
    value: string;
}

interface FormatSelectProps {
    value: string;
    onValueChange: (v: string) => void;
    /** The sentinel value that means "all formats" (e.g. `'__all__'`). */
    allValue: string;
    options: FormatSelectOption[];
    allLabel?: string;
    className?: string;
}

/**
 * Single-select dropdown for Lorcana formats.
 * Shows an "All Formats" option and a colored FormatBadge for each individual format.
 */
export const FormatSelect: React.FC<FormatSelectProps> = ({
    value,
    onValueChange,
    allValue,
    options,
    allLabel = 'All Formats',
    className,
}) => (
    <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={className}>
            <SelectValue placeholder={allLabel}>
                {value === allValue
                    ? allLabel
                    : <FormatBadge format={value as LorcanaGameFormat} fullLabel className="text-[10px]" />}
            </SelectValue>
        </SelectTrigger>
        <SelectContent>
            <SelectItem value={allValue}>{allLabel}</SelectItem>
            {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                    <FormatBadge format={opt.value as LorcanaGameFormat} fullLabel className="text-[10px]" />
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
);
