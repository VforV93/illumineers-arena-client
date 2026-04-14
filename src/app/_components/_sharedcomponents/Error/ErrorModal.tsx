'use client';

import React from 'react';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { getReadableDeckErrors } from '@/app/_validators/DeckValidation/getReadableDeckErrors';
import { IDeckValidationFailures } from '@/app/_validators/DeckValidation/DeckValidationTypes';

export interface ErrorModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    errors?: IDeckValidationFailures | string;
    format?: string;
    /** Stacking order for overlay + panel (e.g. above full-screen UI at z-index 9999). */
    zIndex?: number;
}

export const ErrorModal: React.FC<ErrorModalProps> = ({
    open,
    onClose,
    title,
    errors,
    format = 'Core',
    zIndex,
}) => {
    let messages: string[];
    if (typeof errors === 'string') {
        messages = [errors];
    } else {
        messages = errors ? getReadableDeckErrors(errors, format) : ['Unknown error'];
    }

    return (
        <AppDialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) onClose();
            }}
            title={<span className="text-destructive font-semibold">{title}</span>}
            footer={
                <AppButton variant="danger" onClick={onClose}>
                    Close
                </AppButton>
            }
            className="min-w-[400px] max-w-[90vw]"
            zIndex={zIndex}
        >
            <ul className="list-disc list-inside m-0 pl-5 space-y-1 text-sm text-foreground">
                {messages.map((msg, index) => (
                    <li key={index}>{msg}</li>
                ))}
            </ul>
        </AppDialog>
    );
};
