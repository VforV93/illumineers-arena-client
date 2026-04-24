import * as React from 'react';
import { Button, type ButtonProps } from '../button';
import { cn } from '@/lib/utils';
import { Kbd } from '@/app/_components/ui/kbd';

export type AppButtonVariant =
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'save'
    | 'ghost'
    | 'pass'
    | 'done'
    | 'cancel'
    | 'questAll';
export interface AppButtonProps extends Omit<ButtonProps, 'variant'> {
    variant?: AppButtonVariant;
    /** When true, do not show the variant keyboard hint (e.g. ↵ for `done`). */
    hideShortcut?: boolean;
}

export interface AppButtonInternalProps extends AppButtonProps {
    flex: boolean;
}

const getShortcut = (variant: AppButtonVariant | undefined) => {
    switch (variant) {
        case 'pass':
            return { label: 'Space', symbol: '␣' };
        case 'done':
            return { label: 'Enter', symbol: '↵' };
        case 'cancel':
            return { label: 'Esc', symbol: 'Esc' };
        case 'questAll':
            return { label: 'Shift', symbol: '⇧' };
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
        case 'save':
            return 'save';
        case 'ghost':
            return 'ghost';
        case 'pass':
            return 'pass';
        case 'done':
            return 'done';
        case 'cancel':
            return 'cancel';
        case 'questAll':
            return 'questAll';
        case 'primary':
        default:
            return 'default';
    }
};

const AppButtonInternal = React.forwardRef<HTMLButtonElement, AppButtonInternalProps>(
    ({ variant = 'primary', flex, className, children, hideShortcut, ...props }, ref) => {
        const shortcut = hideShortcut ? null : getShortcut(variant);

        return (
            <Button
                ref={ref}
                variant={mapVariant(variant)}
                className={cn('cursor-pointer', className)}
                {...props}
            >
                <span className={flex ? 'inline-flex items-center gap-1' : 'inline-block items-center gap-1'}>
                    {children}
                    {shortcut && (
                        <Kbd aria-label={shortcut.label} color="white" className="ml-1 hidden font-sans sm:inline-flex">{shortcut.symbol}</Kbd>
                    )}
                </span>
            </Button>
        );
    }
);

AppButtonInternal.displayName = 'AppButtonInternal';

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
    ({ variant = 'primary', className, children, ...props }, ref) => {
        return (
            <AppButtonInternal variant={variant} flex={true} className={className} {...props}>
                {children}
            </AppButtonInternal>
        );
    }
);

export const AppButtonPrompt = React.forwardRef<HTMLButtonElement, AppButtonProps>(
    ({ variant = 'primary', className, children, ...props }, ref) => {
        return (
            <AppButtonInternal variant={variant} flex={false} className={className} {...props}>
                {children}
            </AppButtonInternal>
        );
    }
);

AppButton.displayName = 'AppButton';
AppButtonPrompt.displayName = 'AppButtonPrompt';
