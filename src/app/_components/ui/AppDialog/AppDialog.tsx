'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogFooter,
    DialogTitle,
    DialogDescription,
} from '../dialog';
import { AppButton } from '../AppButton/AppButton';
import { cn } from '@/lib/utils';

export interface AppDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: React.ReactNode;
    description?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
    /** Stacking order for overlay + panel (default 50). */
    zIndex?: number;
    /** Renders a dismiss control in the top-right of the header (calls `onOpenChange(false)`). */
    showCloseButton?: boolean;
}

export const AppDialog: React.FC<AppDialogProps> = ({
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    className,
    zIndex = 50,
    showCloseButton = false,
}) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
            className={cn(className)}
            zIndex={zIndex}
            {...(!description ? { 'aria-describedby': undefined } : {})}
        >
            <DialogHeader
                className={cn(
                    'shrink-0',
                    showCloseButton
                        ? 'flex flex-row items-center justify-between gap-2 space-y-0 sm:flex sm:text-left'
                        : 'flex flex-col',
                )}
            >
                {showCloseButton ? (
                    <>
                        <div className="min-w-0 flex-1 space-y-1.5 text-left">
                            <DialogTitle>{title}</DialogTitle>
                            {description && (
                                <DialogDescription>{description}</DialogDescription>
                            )}
                        </div>
                        <AppButton
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() => onOpenChange(false)}
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" />
                        </AppButton>
                    </>
                ) : (
                    <>
                        <DialogTitle>{title}</DialogTitle>
                        {description && (
                            <DialogDescription>{description}</DialogDescription>
                        )}
                    </>
                )}
            </DialogHeader>
            {children}
            {footer && <DialogFooter>{footer}</DialogFooter>}
        </DialogContent>
    </Dialog>
);

export interface AppConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: React.ReactNode;
    description?: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    variant?: 'primary' | 'danger';
}

export const AppConfirmDialog: React.FC<AppConfirmDialogProps> = ({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    variant = 'primary',
}) => {
    const handleConfirm = () => {
        onConfirm();
        onOpenChange(false);
    };
    return (
        <AppDialog
            open={open}
            onOpenChange={onOpenChange}
            title={title}
            description={description}
            footer={
                <>
                    <AppButton
                        variant="secondary"
                        onClick={() => onOpenChange(false)}
                    >
                        {cancelLabel}
                    </AppButton>
                    <AppButton variant={variant} onClick={handleConfirm}>
                        {confirmLabel}
                    </AppButton>
                </>
            }
        >
            {null}
        </AppDialog>
    );
};
