import * as React from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
    | 'default'
    | 'outline'
    | 'ghost'
    | 'destructive'
    | 'save'
    | 'pass'
    | 'done'
    | 'cancel'
    | 'questAll';
export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
    default:
        'bg-primary text-primary-foreground hover:bg-primary/90',
    outline:
        'border border-border bg-background text-foreground hover:bg-muted',
    ghost:
        'bg-muted text-foreground hover:bg-muted/80',
    destructive:
        'bg-destructive text-white hover:bg-destructive/90',
    save:
    'bg-emerald-600 text-white hover:bg-emerald-700',
    // Yellow / "pass" call-to-action
    pass:
        'bg-amber-600 hover:bg-amber-700 text-black border border-amber-400 hover:border-amber-400 shadow-[0_0_6px_rgba(204,172,0,0.4)] hover:shadow-[0_0_8px_rgba(204,172,0,0.6)]',
    // Green / "done" confirmation
    done:
        'bg-emerald-700 hover:bg-emerald-600 text-emerald-50 border border-emerald-400/70 hover:border-emerald-300 shadow-[0_0_6px_rgba(16,185,129,0.5)] hover:shadow-[0_0_8px_rgba(16,185,129,0.7)]',
    // Red / "cancel" destructive-ish action
    cancel:
        'bg-rose-800 hover:bg-rose-700 text-rose-50 border border-rose-500/70 hover:border-rose-300 shadow-[0_0_6px_rgba(248,113,113,0.5)] hover:shadow-[0_0_8px_rgba(248,113,113,0.7)]',
    // Quest All (tray) — blue tone, distinct from "done" (emerald)
    questAll:
        'bg-blue-600 hover:bg-blue-500 text-white border border-blue-300/80 shadow-[0_0_6px_rgba(59,130,246,0.45)] hover:shadow-[0_0_8px_rgba(59,130,246,0.65)]',
};

const sizeClasses: Record<ButtonSize, string> = {
    default: 'h-9 px-4 py-2',
    sm: 'h-8 rounded-md px-3 text-xs',
    lg: 'h-10 rounded-md px-6',
    icon: 'h-9 w-9',
};

const baseClasses =
    'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-background';

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'default', size = 'default', type = 'button', ...props }, ref) => {
        return (
            <button
                ref={ref}
                type={type}
                className={cn(
                    baseClasses,
                    variantClasses[variant],
                    sizeClasses[size],
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = 'Button';

