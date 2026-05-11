'use client';

import * as React from 'react';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

export interface PurchaseConfirmDialogProps {
    open: boolean;
    itemKey: string;
    itemLabel: string;
    priceTix: number;
    currentBalance: number;
    isPurchasing: boolean;
    errorMessage?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export function PurchaseConfirmDialog({ open, itemKey, itemLabel, priceTix, currentBalance, isPurchasing, errorMessage, onConfirm, onCancel }: PurchaseConfirmDialogProps): React.ReactElement {
    const balanceAfter = currentBalance - priceTix;
    const insufficient = balanceAfter < 0;

    return (
        <AppDialog
            open={open}
            onOpenChange={(o) => { if (!o) { onCancel(); } }}
            title="Confirm purchase"
            footer={
                <div className="flex gap-2 justify-end">
                    <AppButton variant="secondary" onClick={onCancel} disabled={isPurchasing}>Cancel</AppButton>
                    <AppButton onClick={onConfirm} disabled={isPurchasing || insufficient}>
                        {isPurchasing ? 'Purchasing…' : `Buy for ${priceTix} Tix`}
                    </AppButton>
                </div>
            }
        >
            <div className="space-y-2 text-sm">
                <div><span className="text-muted-foreground">Item:</span> <span className="font-medium">{itemLabel}</span></div>
                <div className="font-mono text-xs text-muted-foreground">{itemKey}</div>
                <div className="pt-2 border-t border-border">
                    <div>Current balance: <span className="font-mono">{currentBalance} Tix</span></div>
                    <div>Price: <span className="font-mono">{priceTix} Tix</span></div>
                    <div className={insufficient ? 'text-destructive' : ''}>
                        Balance after: <span className="font-mono">{balanceAfter} Tix</span>
                    </div>
                </div>
                {errorMessage !== undefined && <div className="pt-2 text-destructive">{errorMessage}</div>}
            </div>
        </AppDialog>
    );
}

export default PurchaseConfirmDialog;
