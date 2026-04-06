'use client';

import * as React from 'react';
import { format, parse, isValid } from 'date-fns';
import { Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import { Calendar } from '@/app/_components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/app/_components/ui/popover';
import { Button } from '@/app/_components/ui/button';
import { Input } from '@/app/_components/ui/input';
import { cn } from '@/lib/utils';

const DATE_TIME_LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm";

export interface DateTimePickerProps {
    /** Value in datetime-local format: yyyy-MM-dd'T'HH:mm */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    id?: string;
    disabled?: boolean;
}

export function DateTimePicker({
    value,
    onChange,
    placeholder = 'Pick date and time',
    className,
    id,
    disabled,
}: DateTimePickerProps) {
    const [open, setOpen] = React.useState(false);

    const date = React.useMemo(() => {
        if (!value) return undefined;
        const d = parse(value, DATE_TIME_LOCAL_FORMAT, new Date());
        return isValid(d) ? d : undefined;
    }, [value]);

    const [timeInput, setTimeInput] = React.useState(() => {
        if (!value) return '12:00';
        const d = parse(value, DATE_TIME_LOCAL_FORMAT, new Date());
        return isValid(d) ? format(d, 'HH:mm') : '12:00';
    });

    React.useEffect(() => {
        if (value) {
            const d = parse(value, DATE_TIME_LOCAL_FORMAT, new Date());
            if (isValid(d)) setTimeInput(format(d, 'HH:mm'));
        } else {
            setTimeInput('12:00');
        }
    }, [value]);

    const updateValue = React.useCallback(
        (newDate: Date | undefined, timeStr: string) => {
            if (!newDate) {
                onChange('');
                return;
            }
            const [h = 0, m = 0] = timeStr.split(':').map(Number);
            const combined = new Date(newDate);
            combined.setHours(h, m, 0, 0);
            onChange(format(combined, DATE_TIME_LOCAL_FORMAT));
        },
        [onChange]
    );

    const handleSelect = React.useCallback(
        (selected: Date | undefined) => {
            if (!selected) {
                onChange('');
                return;
            }
            const [h = 0, m = 0] = timeInput.split(':').map(Number);
            const combined = new Date(selected);
            combined.setHours(h, m, 0, 0);
            onChange(format(combined, DATE_TIME_LOCAL_FORMAT));
        },
        [onChange, timeInput]
    );

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        setTimeInput(v);
        if (date && /^\d{1,2}:\d{2}$/.test(v)) {
            updateValue(date, v);
        }
    };

    const handleSetNow = () => {
        const now = new Date();
        const valueNow = format(now, DATE_TIME_LOCAL_FORMAT);
        setTimeInput(format(now, 'HH:mm'));
        onChange(valueNow);
    };

    const handleClear = () => {
        setTimeInput('12:00');
        onChange('');
        setOpen(false);
    };

    const displayLabel = date
        ? `${format(date, 'PPP')} · ${timeInput}`
        : placeholder;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    variant="outline"
                    disabled={disabled}
                    className={cn(
                        'h-10 w-full min-w-[240px] justify-start gap-3 rounded-lg border border-white/20 bg-white/5 pl-4 pr-2 text-left font-normal text-white transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/30',
                        !value && 'text-white/50',
                        className
                    )}
                >
                    <CalendarIcon className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{displayLabel}</span>
                    {value && (
                        <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleClear();
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleClear();
                                }
                            }}
                            className="shrink-0 rounded p-1 text-white/50 hover:bg-white/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                            aria-label="Clear date and time"
                        >
                            <X className="h-4 w-4" aria-hidden />
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-auto p-0 overflow-hidden rounded-xl border border-white/15 bg-[rgba(18,18,18,0.98)] shadow-xl backdrop-blur-sm"
                align="start"
                sideOffset={8}
            >
                <div className="flex flex-row">
                    <div className="flex flex-col items-center gap-2 border-r border-white/10 py-3 px-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                            TIME
                        </span>
                        <label
                            className={cn(
                                'relative flex items-center rounded-lg border bg-white/5 transition-all duration-200',
                                'border-white/20 hover:border-white/30',
                                'has-[:focus]:border-white/40 has-[:focus]:bg-white/10 has-[:focus]:ring-2 has-[:focus]:ring-white/25 has-[:focus]:ring-offset-2 has-[:focus]:ring-offset-[rgba(18,18,18,0.98)]',
                                'has-[:focus]:shadow-[0_0_0_1px_rgba(255,255,255,0.15)]'
                            )}
                        >
                            <Input
                                type="time"
                                value={timeInput}
                                onChange={handleTimeChange}
                                className={cn(
                                    'h-9 w-[88px] border-0 bg-transparent py-2 pl-3 pr-8 text-sm font-medium text-white outline-none placeholder:text-white/40',
                                    'focus-visible:ring-0 focus-visible:ring-offset-0',
                                    '[color-scheme:dark]',
                                    'selection:bg-white/30 selection:text-white'
                                )}
                            />
                        </label>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleSetNow}
                            className="h-7 gap-1.5 px-2 text-xs text-white/70 hover:bg-white/10 hover:text-white"
                        >
                            <Clock className="h-3.5 w-3.5" aria-hidden />
                            Now
                        </Button>
                    </div>
                    <div className="p-2">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={handleSelect}
                            autoFocus
                        />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
