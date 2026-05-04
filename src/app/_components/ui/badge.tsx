import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import {
    LorcanaGameFormat,
    FormatLabels,
} from '@/app/_constants/constants';


/** Short tags used in UI badges for formats */
enum LorcanaGameFormatTag {
    Core = 'core',
    Prev = 'prev',
    Infy = 'infy',
    Invalid = 'No format',
}

const FormatTagByFormat: Record<LorcanaGameFormat, LorcanaGameFormatTag> = {
    [LorcanaGameFormat.Core]: LorcanaGameFormatTag.Core,
    [LorcanaGameFormat.NextSetPreview]: LorcanaGameFormatTag.Prev,
    [LorcanaGameFormat.Infinity]: LorcanaGameFormatTag.Infy,
    [LorcanaGameFormat.Invalid]: LorcanaGameFormatTag.Invalid,
};

const badgeVariants = cva(
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
    {
        variants: {
            variant: {
                default:
                    'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
                secondary:
                    'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
                destructive:
                    'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
                outline: 'text-foreground',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof badgeVariants> {
    /** When true (default), applies Tailwind uppercase + tracking-wide */
    uppercase?: boolean;
}

function Badge({
    className,
    variant,
    uppercase = true,
    ...props
}: BadgeProps) {
    return (
        <div
            className={cn(
                badgeVariants({ variant }),
                uppercase && 'uppercase tracking-wide',
                className
            )}
            {...props}
        />
    );
}

interface FormatBadgeProps {
    format: LorcanaGameFormat;
    fullLabel?: boolean;
    className?: string;
    uppercase?: boolean;
}

/** Border/background/text classes for format chips (shared with FormatBadge and other UIs) */
export const formatBadgeVariantClasses: Record<LorcanaGameFormat, string> = {
    [LorcanaGameFormat.Core]:
        'border-emerald-500/70 bg-[#082429] text-emerald-200',
    [LorcanaGameFormat.NextSetPreview]:
        'border-amber-400/70 bg-[#2b2319] text-amber-100',
    [LorcanaGameFormat.Infinity]:
        'border-violet-500/70 bg-[#1a143d] text-violet-200',
    [LorcanaGameFormat.Invalid]:
        'border-red-500/70 bg-[#bb0707] text-red-200',
};

function FormatBadge({
    format,
    fullLabel = false,
    className,
    uppercase = true,
}: FormatBadgeProps) {
    const label = FormatLabels[format] ?? format;
    const tag = FormatTagByFormat[format];
    const colorClasses = formatBadgeVariantClasses[format];

    return (
        <Badge
            variant="outline"
            uppercase={uppercase}
            className={cn(
                colorClasses,
                className
            )}
            title={label}
        >
            {fullLabel ? label : tag}
        </Badge>
    );
}

export { Badge, badgeVariants, FormatBadge };



