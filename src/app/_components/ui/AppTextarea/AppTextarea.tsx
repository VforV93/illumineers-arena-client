'use client';

import * as React from 'react';
import { Textarea, type TextareaProps } from '../textarea';
import { cn } from '@/lib/utils';

export interface AppTextareaProps extends Omit<TextareaProps, 'className'> {
    label?: React.ReactNode;
    helperText?: React.ReactNode;
    errorMessage?: string;
    fullWidth?: boolean;
    className?: string;
    textareaClassName?: string;
}

export const AppTextarea = React.forwardRef<HTMLTextAreaElement, AppTextareaProps>(
    (
        {
            label,
            helperText,
            errorMessage,
            fullWidth = true,
            className,
            textareaClassName,
            id: idProp,
            ...textareaProps
        },
        ref
    ) => {
        const generatedId = React.useId();
        const id = idProp ?? generatedId;
        const hasError = Boolean(errorMessage);

        return (
            <div className={cn('space-y-1.5', fullWidth && 'w-full', className)}>
                {label && (
                    <label
                        htmlFor={id}
                        className="text-sm font-medium text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        {label}
                    </label>
                )}
                <Textarea
                    ref={ref}
                    id={id}
                    aria-invalid={hasError}
                    aria-describedby={
                        hasError ? `${id}-error` : helperText ? `${id}-helper` : undefined
                    }
                    className={cn('border border-white/50 mt-1', hasError && 'border-destructive focus-visible:ring-destructive', textareaClassName)}
                    {...textareaProps}
                />
                {errorMessage && (
                    <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
                        {errorMessage}
                    </p>
                )}
                {helperText && !errorMessage && (
                    <p id={`${id}-helper`} className="text-sm text-muted-foreground">
                        {helperText}
                    </p>
                )}
            </div>
        );
    }
);

AppTextarea.displayName = 'AppTextarea';
