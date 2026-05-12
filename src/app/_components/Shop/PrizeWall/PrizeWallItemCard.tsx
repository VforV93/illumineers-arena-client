'use client';

import * as React from 'react';
import Image from 'next/image';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';
import { cn } from '@/lib/utils';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import type { AffordabilityBucket } from '@/app/_hooks/data/cosmetics';

export interface PrizeWallItemCardProps {
    label: string;
    storageKey?: string;
    priceTix: number;
    affordability: AffordabilityBucket;
    perUserRemaining: number;
    onBuy: () => void;
    isPurchasing: boolean;
    owned?: boolean;
}

const AFFORDABILITY_TONE: Record<AffordabilityBucket, string> = {
    affordable: 'bg-emerald-600',
    almostThere: 'bg-yellow-600',
    premium: 'bg-red-700',
};

const AFFORDABILITY_LABEL: Record<AffordabilityBucket, string> = {
    affordable: 'Affordable',
    almostThere: 'Almost there',
    premium: 'Premium',
};

export function PrizeWallItemCard({ label, storageKey, priceTix, affordability, perUserRemaining, onBuy, isPurchasing, owned = false }: PrizeWallItemCardProps): React.ReactElement {
    const cdnUrl = storageKey !== undefined ? `${CDN_ENDPOINT_CATALOG}/${storageKey}` : undefined;
    const soldOut = perUserRemaining === 0;
    const cantBuy = soldOut || owned;

    return (
        <div
            className={cn(
                'flex flex-col w-44 rounded-xl border border-border bg-card overflow-hidden',
                owned && 'opacity-60'
            )}
        >
            <div className="relative aspect-[3/4] bg-muted/40">
                {cdnUrl !== undefined ? (
                    <Image src={cdnUrl} alt={label} fill className="object-contain p-2" />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">{label}</div>
                )}
                {!owned && affordability !== 'premium' && (
                    <span className={cn('absolute top-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold text-white', AFFORDABILITY_TONE[affordability])}>
                        {AFFORDABILITY_LABEL[affordability]}
                    </span>
                )}
            </div>
            <div className="p-3 space-y-2">
                <div className="font-medium text-sm truncate" title={label}>{label}</div>
                <div className="flex items-center justify-between text-sm pt-1">
                    <span className="font-semibold">{priceTix} Tix</span>
                    <AppButton variant="primary" onClick={onBuy} disabled={cantBuy || isPurchasing} className="px-3 py-1 text-xs">
                        {owned ? 'Owned' : soldOut ? 'Limit reached' : isPurchasing ? '…' : 'Buy'}
                    </AppButton>
                </div>
            </div>
        </div>
    );
}

export default PrizeWallItemCard;
