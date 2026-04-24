'use client';

import * as React from 'react';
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
}) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
            className={cn(className)}
            zIndex={zIndex}
            {...(!description ? { 'aria-describedby': undefined } : {})}
        >
            <DialogHeader className="shrink-0">
                <DialogTitle>{title}</DialogTitle>
                {description && (
                    <DialogDescription>{description}</DialogDescription>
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
