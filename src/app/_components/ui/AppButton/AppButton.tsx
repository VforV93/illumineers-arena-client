import * as React from 'react';
import { Button, type ButtonProps } from '../button';
import { cn } from '@/lib/utils';
import { Kbd } from '@/app/_components/ui/kbd';

export type AppButtonVariant =
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'ghost'
    | 'pass'
    | 'done'
    | 'cancel';
export interface AppButtonProps extends Omit<ButtonProps, 'variant'> {
    variant?: AppButtonVariant;
}

const getShortcut = (variant: AppButtonVariant | undefined) => {
    switch (variant) {
        case 'pass':
            return { label: 'Space', symbol: '␣' };
        case 'done':
            return { label: 'Enter', symbol: '↵' };
        case 'cancel':
            return { label: 'Esc', symbol: 'Esc' };
        default:
            return null;
    }
};

const mapVariant = (variant: AppButtonVariant | undefined): ButtonProps['variant'] => {
    switch (variant) {
        case 'secondary':
            return 'outline';
        case 'danger':
            return 'destructive';
        case 'ghost':
            return 'ghost';
        case 'pass':
            return 'pass';
        case 'done':
            return 'done';
        case 'cancel':
            return 'cancel';
        case 'primary':
        default:
            return 'default';
    }
};

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
    ({ variant = 'primary', className, children, ...props }, ref) => {
        const shortcut = getShortcut(variant);

        return (
            <Button
                ref={ref}
                variant={mapVariant(variant)}
                className={cn('cursor-pointer', className)}
                {...props}
            >
                <span className="inline-block items-center gap-1">
                    {children}
                    {shortcut && (
                        <Kbd aria-label={shortcut.label} color="white" className="ml-2">{shortcut.symbol}</Kbd>
                    )}
                </span>
            </Button>
        );
    }
);

AppButton.displayName = 'AppButton';

