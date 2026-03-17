import * as React from 'react';
import { cn } from '@/lib/utils';

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {}

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
    ({ className, ...props }, ref) => {
        return (
            <kbd
                ref={ref as React.RefObject<HTMLSpanElement>}
                className={cn(
                    'inline-flex h-5 items-center rounded bg-black/50 px-1.5 font-mono text-[0.7rem] font-medium text-foreground/80',
                    className
                )}
                {...props}
            />
        );
    }
);

Kbd.displayName = 'Kbd';

