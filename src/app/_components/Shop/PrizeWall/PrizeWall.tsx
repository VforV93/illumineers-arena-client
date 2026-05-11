'use client';

import * as React from 'react';
import { useState, useMemo } from 'react';
import { Clock, Ticket } from 'lucide-react';
import { cn } from '@/lib/utils';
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

    const orderedOffers = useMemo(() => {
        if (rotation === undefined) {
            return [] as IShopOffer[];
        }
        const keysInOrder = [
            ...rotation.segments.featured,
            ...rotation.segments.standard,
            ...rotation.segments.premium,
        ];
        return keysInOrder
            .map((k) => rotation.items.find((o) => o.itemKey === k))
            .filter((o): o is IShopOffer => o !== undefined);
    }, [rotation]);

    if (rotationOverride === undefined && rotationQuery.isLoading) {
        return <div className="py-12 text-center text-muted-foreground">Loading Prize Wall…</div>;
    }
    if (rotation === undefined) {
        return (
            <div className="py-12 text-center text-muted-foreground">
                No active rotation right now. Check back later.
            </div>
        );
    }

    if (orderedOffers.length === 0) {
        return <div className="py-12 text-center text-muted-foreground">No offers in this rotation.</div>;
    }

    const ownedKeys = new Set((inventoryQuery.data?.items ?? []).map((i) => i.itemKey));
    const catalogByKey = new Map((catalogQuery.data?.items ?? []).map((c) => [c.key, c]));

    const handleConfirm = async () => {
        if (pending === null) {
            return;
        }
        setErrorMessage(undefined);
        try {
            const result = await purchaseMutation.mutateAsync({ itemKey: pending.itemKey, expectedPriceTix: pending.priceTix, rotationVersion: rotation.version });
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
        <div className="w-full space-y-6">
            <header
                className={cn(
                    'sticky top-11 z-30 -mx-6 mb-6 flex flex-col gap-3 px-6 py-3',
                    'sm:flex-row sm:items-center sm:justify-end sm:gap-4'
                )}
                aria-label="Prize wall countdown and balance"
            >
                <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
                    <div
                        className={cn(
                            'flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border/80 px-3',
                            'bg-card/85 shadow-md backdrop-blur-md supports-[backdrop-filter]:bg-card/70',
                            'ring-1 ring-border/40'
                        )}
                    >
                        <Clock className="size-3 shrink-0 text-muted-foreground sm:size-3.5" aria-hidden />
                        <RotationCountdown
                            endsAt={rotation.endsAt}
                            className="min-h-3 text-xs sm:min-h-3.5 sm:text-sm"
                        />
                    </div>
                    <div
                        className={cn(
                            'flex h-10 shrink-0 items-center gap-2 rounded-xl border border-primary/30 px-3',
                            'bg-card/85 shadow-md backdrop-blur-md supports-[backdrop-filter]:bg-card/70',
                            'ring-1 ring-primary/15'
                        )}
                    >
                        <Ticket className="size-3 shrink-0 text-primary sm:size-3.5" aria-hidden />
                        <div className="inline-flex items-center gap-x-2 leading-none">
                            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:text-sm">
                                Balance
                            </span>
                            <span className="font-mono text-sm font-semibold tabular-nums text-[#00ffc8] sm:text-base">
                                {walletBalance}
                            </span>
                            <span className="text-xs font-normal text-muted-foreground sm:text-sm">Tix</span>
                        </div>
                    </div>
                </div>
            </header>
            <section className="scroll-mt-28" aria-label="Shop offers">
                <div className="flex flex-wrap gap-4">
                    {orderedOffers.map((offer) => {
                        const catalogItem = catalogByKey.get(offer.itemKey);
                        const label = catalogItem?.assets.label ?? offer.itemKey;
                        const storageKey = catalogItem?.assets.storageKey;
                        return (
                            <PrizeWallItemCard
                                key={offer.itemKey}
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
