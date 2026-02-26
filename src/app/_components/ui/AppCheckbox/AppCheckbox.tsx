'use client';

import * as React from 'react';
import { Checkbox } from '../checkbox';
import { cn } from '@/lib/utils';

export interface AppCheckboxProps
    extends Omit<
        React.ComponentPropsWithoutRef<typeof Checkbox>,
        'onCheckedChange'
    > {
    label?: React.ReactNode;
    description?: React.ReactNode;
    onCheckedChange?: (checked: boolean) => void;
}

export const AppCheckbox = React.forwardRef<
    React.ComponentRef<typeof Checkbox>,
    AppCheckboxProps
>(
    (
        { className, label, description, checked, onCheckedChange, id, ...props },
        ref
    ) => {
        const generatedId = React.useId();
        const resolvedId = id ?? generatedId;
        return (
            <div className={cn('flex items-start space-x-2', className)}>
                <Checkbox
                    ref={ref}
                    id={resolvedId}
                    checked={checked}
                    onCheckedChange={(value) =>
                        onCheckedChange?.(value === true)
                    }
                    {...props}
                />
                {(label ?? description) && (
                    <div className="grid gap-1.5 leading-none">
                        {label && (
                            <label
                                htmlFor={resolvedId}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                            >
                                {label}
                            </label>
                        )}
                        {description && (
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {description}
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    }
);
AppCheckbox.displayName = 'AppCheckbox';
