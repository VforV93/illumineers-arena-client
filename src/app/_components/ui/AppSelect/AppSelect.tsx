'use client';

import * as React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../select';

export interface AppSelectOption {
    value: string;
    label: string;
}

export interface AppSelectProps {
    value?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    options: AppSelectOption[];
    disabled?: boolean;
    className?: string;
}

export const AppSelect: React.FC<AppSelectProps> = ({
    value,
    onValueChange,
    placeholder = 'Select...',
    options,
    disabled,
    className,
}) => (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className={className}>
            <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="z-[1999]">
            {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
);
