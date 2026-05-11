'use client';

import * as React from 'react';
import { useState } from 'react';
import { useShopRotationQuery, useInventoryQuery, usePurchaseItemMutation, useCatalogQuery } from '@/app/_hooks/queries';
import { useWalletQuery } from '@/app/_hooks/queries/useWalletQuery';
import { PrizeWallItemCard } from './PrizeWallItemCard';
import { PurchaseConfirmDialog } from './PurchaseConfirmDialog';
import { RotationCountdown } from './RotationCountdown';
import type { IShopOffer, IShopRotationView } from '@/app/_hooks/data/cosmetics';

export interface PrizeWallProps {
    rotationOverride?: IShopRotationView;
    walletBalanceOverride?: number;
}

interface PendingPurchase {
    itemKey: string;
    label: string;
    priceTix: number;
}

export function PrizeWall({ rotationOverride, walletBalanceOverride }: PrizeWallProps): React.ReactElement {
    const rotationQuery = useShopRotationQuery(rotationOverride === undefined);
    const wallet = useWalletQuery();
    const inventoryQuery = useInventoryQuery();
    const catalogQuery = useCatalogQuery();
    const purchaseMutation = usePurchaseItemMutation();
    const [pending, setPending] = useState<PendingPurchase | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);

    const rotation = rotationOverride ?? rotationQuery.data;
    const walletBalance = walletBalanceOverride ?? wallet.tixBalance;

    if (rotationOverride === undefined && rotationQuery.isLoading) {
        return <div className="p-8 text-center text-muted-foreground">Loading Prize Wall…</div>;
    }
    if (rotation === undefined) {
        return <div className="p-8 text-center text-muted-foreground">No active rotation right now. Check back later.</div>;
    }

    const ownedKeys = new Set((inventoryQuery.data?.items ?? []).map((i) => i.itemKey));
    const catalogByKey = new Map((catalogQuery.data?.items ?? []).map((c) => [c.key, c]));

    const renderSegment = (title: string, itemKeys: string[]) => {
        const offers = itemKeys
            .map((k) => rotation.items.find((o) => o.itemKey === k))
            .filter((o): o is IShopOffer => o !== undefined);
        if (offers.length === 0) {
            return null;
        }
        return (
            <section key={title}>
                <h2 className="text-lg font-semibold mb-3">{title}</h2>
                <div className="flex flex-wrap gap-4">
                    {offers.map((offer) => {
                        const catalogItem = catalogByKey.get(offer.itemKey);
                        const label = catalogItem?.assets.label ?? offer.itemKey;
                        const storageKey = catalogItem?.assets.storageKey;
                        return (
                            <PrizeWallItemCard
                                key={offer.itemKey}
                                itemKey={offer.itemKey}
                                label={label}
                                storageKey={storageKey}
                                priceTix={offer.priceTix}
                                affordability={offer.affordability}
                                perUserRemaining={offer.perUserRemaining}
                                isPurchasing={purchaseMutation.isPending && pending?.itemKey === offer.itemKey}
                                owned={ownedKeys.has(offer.itemKey)}
                                onBuy={() => setPending({ itemKey: offer.itemKey, label, priceTix: offer.priceTix })}
                            />
                        );
                    })}
                </div>
            </section>
        );
    };

    const handleConfirm = async () => {
        if (pending === null) {
            return;
        }
        setErrorMessage(undefined);
        try {
            const result = await purchaseMutation.mutateAsync({ itemKey: pending.itemKey, expectedPriceTix: pending.priceTix });
            if (result.success) {
                setPending(null);
            } else {
                setErrorMessage(result.message ?? 'Purchase failed');
            }
        } catch (err) {
            setErrorMessage((err as Error).message ?? 'Purchase failed');
        }
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            <header className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Prize Wall</h1>
                    <div className="text-sm text-muted-foreground font-mono">{rotation.rotationId}</div>
                </div>
                <div className="flex items-center gap-4">
                    <RotationCountdown endsAt={rotation.endsAt} />
                    <div className="px-3 py-1.5 rounded-md bg-card border border-border text-sm">
                        Balance: <span className="font-mono font-semibold">{walletBalance} Tix</span>
                    </div>
                </div>
            </header>
            {renderSegment('Featured', rotation.segments.featured)}
            {renderSegment('Standard', rotation.segments.standard)}
            {renderSegment('Premium', rotation.segments.premium)}
            <PurchaseConfirmDialog
                open={pending !== null}
                itemKey={pending?.itemKey ?? ''}
                itemLabel={pending?.label ?? ''}
                priceTix={pending?.priceTix ?? 0}
                currentBalance={walletBalance}
                isPurchasing={purchaseMutation.isPending}
                errorMessage={errorMessage}
                onConfirm={handleConfirm}
                onCancel={() => { setPending(null); setErrorMessage(undefined); }}
            />
        </div>
    );
}

export default PrizeWall;
