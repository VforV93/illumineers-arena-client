'use client';

import React from 'react';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

export interface ConfirmationDialogProps {
    open: boolean;
    title: string;
    message: string;
    onCancel: () => void;
    onConfirm: () => void;
    confirmButtonText?: string;
    cancelButtonText?: string;
    /** Use 'danger' for destructive actions (e.g. delete). Default 'primary'. */
    confirmVariant?: 'primary' | 'danger';
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
    open,
    title,
    message,
    onCancel,
    onConfirm,
    confirmButtonText = 'Delete',
    cancelButtonText = 'Cancel',
    confirmVariant = 'danger',
}) => {
    const handleConfirm = () => {
        onConfirm();
    };

    const handleCancel = () => {
        onCancel();
    };

    return (
        <AppDialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) onCancel();
            }}
            title={title}
            description={message}
            footer={
                <>
                    <AppButton variant="secondary" onClick={handleCancel}>
                        {cancelButtonText}
                    </AppButton>
                    <AppButton variant={confirmVariant} onClick={handleConfirm}>
                        {confirmButtonText}
                    </AppButton>
                </>
            }
        >
            {null}
        </AppDialog>
    );
};

export default ConfirmationDialog;
