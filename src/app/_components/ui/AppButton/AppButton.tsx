import * as React from 'react';
import { Button, type ButtonProps } from '../button';
import { cn } from '@/lib/utils';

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
    ({ variant = 'primary', className, ...props }, ref) => (
        <Button ref={ref} variant={mapVariant(variant)} className={cn("cursor-pointer", className)} {...props} />
    )
);

AppButton.displayName = 'AppButton';

