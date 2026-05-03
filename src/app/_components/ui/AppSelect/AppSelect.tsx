'use client';

import * as React from 'react';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '../select';
import { cn } from '@/lib/utils';

export interface AppSelectOption {
    value: string;
    label: React.ReactNode;
    disabled?: boolean;
}

export interface AppSelectSection {
    heading: string;
    options: AppSelectOption[];
}

export interface AppSelectProps {
    value?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    /** Flat list. Omit when using `sections`. */
    options?: AppSelectOption[];
    /** Grouped list with headings. Omit when using flat `options`. */
    sections?: AppSelectSection[];
    disabled?: boolean;
    className?: string;
    contentClassName?: string;
    /** Custom face shown in the trigger when `value` is set (same pattern as MatchSettingsGroup `SelectValue` children). */
    renderValue?: (ctx: { value: string | undefined }) => React.ReactNode;
    /** Accessibility: forwarded to `SelectTrigger`. */
    'aria-label'?: string;
}

export const AppSelect: React.FC<AppSelectProps> = ({
    value,
    onValueChange,
    placeholder = 'Select...',
    options,
    sections,
    disabled,
    className,
    contentClassName,
    renderValue,
    'aria-label': ariaLabel,
}) => (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className={className} aria-label={ariaLabel}>
            <SelectValue placeholder={placeholder}>
                {renderValue?.({ value })}
            </SelectValue>
        </SelectTrigger>
        <SelectContent className={cn('z-[1999]', contentClassName)}>
            {sections
                ? sections.map((sec, index) => (
                      <SelectGroup key={`${sec.heading}-${index}`}>
                          <SelectLabel>{sec.heading}</SelectLabel>
                          {sec.options.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                                  {opt.label}
                              </SelectItem>
                          ))}
                      </SelectGroup>
                  ))
                : (options ?? []).map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                          {opt.label}
                      </SelectItem>
                  ))}
        </SelectContent>
    </Select>
);
