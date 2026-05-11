'use client';

import * as React from 'react';
import { useInventoryQuery } from '@/app/_hooks/queries';
import type { GrantSource, IInventoryItem, Slot } from '@/app/_hooks/data/cosmetics';

const SLOTS: Slot[] = ['avatar', 'cardback', 'title', 'banner', 'background', 'dice'];

const SOURCE_LABELS: Record<GrantSource, string> = {
    default: 'Default',
    weeklyReward: 'Weekly Reward',
    seasonReward: 'Season Reward',
    rolePerk: 'Role Perk',
    shopPurchase: 'Shop Purchase',
    achievement: 'Achievement',
    adminGrant: 'Admin Grant',
};

function InventoryTab(): React.ReactElement {
    const { data: inventory, isLoading } = useInventoryQuery();

    if (isLoading) {
        return <div className="text-sm text-muted-foreground p-4">Loading inventory…</div>;
    }
    if (!inventory) {
        return <div className="text-sm text-muted-foreground p-4">No inventory.</div>;
    }

    const grouped: Record<string, IInventoryItem[]> = {};
    for (const item of inventory.items) {
        const slotPrefix = item.itemKey.split('.')[0];
        const slot = SLOTS.includes(slotPrefix as Slot) ? slotPrefix : 'other';
        if (!grouped[slot]) {
            grouped[slot] = [];
        }
        grouped[slot].push(item);
    }

    return (
        <section className="space-y-6">
            <h2 className="text-lg font-semibold">Inventory</h2>
            <hr className="border-border" />
            {Object.entries(grouped).map(([slot, items]) => (
                <div key={slot}>
                    <h3 className="text-base font-semibold capitalize mb-2">{slot}</h3>
                    <ul className="space-y-1">
                        {items.map((it) => (
                            <li key={it.dedupKey} className="flex items-center justify-between gap-3 text-sm py-1 px-2 rounded bg-white/5">
                                <span className="font-mono text-xs">{it.itemKey}</span>
                                <span className="text-muted-foreground">{SOURCE_LABELS[it.source]}</span>
                                <span className="text-xs text-muted-foreground/70">{new Date(it.grantedAt).toLocaleDateString()}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    );
}

export default InventoryTab;
