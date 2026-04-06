'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils';

const navButtonClass =
    'inline-flex items-center justify-center rounded-md text-xs font-medium h-7 w-7 p-0 text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 shrink-0';
const dayButtonClass =
    'inline-flex items-center justify-center rounded-full text-xs h-7 w-7 p-0 font-medium text-white/90 hover:bg-white/15 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40';

function WhiteChevron({ orientation, className, size = 18 }: { orientation?: string; className?: string; size?: number }) {
    const iconClass = 'text-white shrink-0';
    if (orientation === 'left') return <ChevronLeft className={cn(iconClass, className)} size={size} strokeWidth={2.5} />;
    if (orientation === 'right') return <ChevronRight className={cn(iconClass, className)} size={size} strokeWidth={2.5} />;
    return null;
}

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, components, ...props }: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            navLayout="around"
            className={cn('p-2', className)}
            components={{
                Chevron: (props) => <WhiteChevron {...props} />,
                ...components,
            }}
            classNames={{
                months: 'flex flex-col sm:flex-row gap-4',
                month: 'grid gap-2 grid-cols-[auto_1fr_auto] grid-rows-[auto_auto_1fr] items-center',
                month_caption: 'flex justify-center pt-0 pb-1 items-center min-h-[1.75rem] row-start-1 col-start-2',
                caption_label: 'text-xs font-semibold text-white',
                nav: 'hidden row-start-2 col-span-3',
                button_previous: cn(navButtonClass, 'col-start-1 row-start-1'),
                button_next: cn(navButtonClass, 'col-start-3 row-start-1'),
                month_grid: 'w-full border-collapse space-y-0.5 row-start-3 col-span-3',
                weekdays: 'flex',
                weekday: 'text-white/50 rounded w-7 font-medium text-[0.65rem] uppercase tracking-wider',
                week: 'flex w-full mt-0.5 gap-0',
                day: 'relative p-0 text-center text-xs focus-within:relative focus-within:z-10',
                day_button: cn(dayButtonClass, 'rounded-full aria-selected:opacity-100'),
                range_start: 'day-range-start rounded-l-full',
                range_end: 'day-range-end rounded-r-full',
                selected:
                    '[&_button]:!bg-white [&_button]:!text-black [&_button]:rounded-full [&_button]:hover:!bg-white/95 [&_button]:hover:!text-black',
                today: 'ring-2 ring-white/40 ring-offset-2 ring-offset-transparent bg-white/5',
                outside:
                    'day-outside [&:not([data-selected])]:[&_button]:!text-white/40 [&_button]:!bg-transparent [&_button]:hover:!bg-transparent [&_button]:cursor-not-allowed [&_button]:pointer-events-none [&[data-selected]]:[&_button]:!text-black [&[data-selected]]:[&_button]:!bg-white [&[data-selected]]:[&_button]:!rounded-full',
                disabled: 'text-white/30 cursor-not-allowed hover:bg-transparent',
                range_middle: 'aria-selected:!bg-white/20 aria-selected:!text-white',
                hidden: 'invisible',
                ...classNames,
            }}
            {...props}
        />
    );
}
Calendar.displayName = 'Calendar';

export { Calendar };
