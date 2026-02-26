import * as React from 'react';
import { Button, type ButtonProps } from '../button';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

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
        case 'primary':
        default:
            return 'default';
    }
};

export const AppButton: React.FC<AppButtonProps> = ({
    variant = 'primary',
    ...props
}) => {
    return <Button variant={mapVariant(variant)} {...props} />;
};

