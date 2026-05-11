'use client';

import * as React from 'react';
import Image from 'next/image';
import { useCosmeticPickerQuery, useEquipItemMutation } from '@/app/_hooks/queries';
import type { ICosmeticPickerEntry, ICosmeticPickerView, Slot } from '@/app/_hooks/data/cosmetics';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';
import { cn } from '@/lib/utils';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import CardBack from '@/app/_components/_sharedcomponents/Preferences/_subComponents/CardBack';
import { Role } from '@/app/_utils/roleUtils';

export type PickerGrouping = 'none' | 'roleTier';

type RoleTierBucket = 'Standard' | 'Legendary' | 'Enchanted' | 'Iconic' | 'Special';

const ROLE_TIER_ORDER: RoleTierBucket[] = ['Standard', 'Legendary', 'Enchanted', 'Iconic', 'Special'];

const ROLE_TIER_LABELS: Record<RoleTierBucket, string> = {
    Standard: 'Standard',
    Legendary: 'Legendary',
    Enchanted: 'Enchanted',
    Iconic: 'Iconic',
    Special: 'Special',
};

/**
 * Derives the section bucket for grouping. Walks the catalog item's roleGrants
 * from lowest tier (Common = Standard) up; returns the first match. Items
 * with no roleGrants (or only role-restricted to high tiers) fall through to
 * 'Special'.
 */
function deriveRoleTier(roleGrants: Role[] | undefined): RoleTierBucket {
    if (roleGrants !== undefined && roleGrants.length > 0) {
        if (roleGrants.includes(Role.Common)) {
            return 'Standard';
        }
        if (roleGrants.includes(Role.Legendary)) {
            return 'Legendary';
        }
        if (roleGrants.includes(Role.Enchanted)) {
            return 'Enchanted';
        }
        if (roleGrants.includes(Role.Iconic)) {
            return 'Iconic';
        }
    }
    return 'Special';
}

function slotPlural(slot: Slot): string {
    const titled = slot.charAt(0).toUpperCase() + slot.slice(1);
    return `${titled}s`;
}

export interface CosmeticPickerProps {
    slot: Slot;
    viewOverride?: ICosmeticPickerView;
    onEquipped?: (itemKey: string) => void;
    onShopAction?: (entry: ICosmeticPickerEntry) => void;
    onRoleAction?: (entry: ICosmeticPickerEntry) => void;
    /** Default 'none' (flat grid). 'roleTier' splits entries into Standard / Legendary / Enchanted / Iconic / Special sections. */
    grouping?: PickerGrouping;
}

const STATUS_CTA: Record<ICosmeticPickerEntry['status'], string> = {
    owned: 'Equip',
    lockedByRole: 'Unlock with role',
    lockedByShop: 'Buy in shop',
    lockedByAchievement: 'Earn achievement',
    lockedByReward: 'Earn through ranked',
};

export function CosmeticPicker({
    slot,
    viewOverride,
    onEquipped,
    onShopAction,
    onRoleAction,
    grouping = 'none',
}: CosmeticPickerProps): React.JSX.Element {
    const query = useCosmeticPickerQuery(slot);
    const equip = useEquipItemMutation();
    const view = viewOverride ?? query.data;

    if (!viewOverride && query.isLoading) {
        return <div className="text-sm text-muted-foreground p-4">Loading {slot}&hellip;</div>;
    }
    if (!view) {
        return <div className="text-sm text-muted-foreground p-4">No {slot} catalog available.</div>;
    }

    const handleEquip = async (itemKey: string) => {
        try {
            await equip.mutateAsync({ slot, itemKey });
            if (onEquipped) {
                onEquipped(itemKey);
            }
        } catch (err) {
            console.error('Equip failed:', err);
        }
    };

    const handleShopAction = (entry: ICosmeticPickerEntry) => {
        if (onShopAction) {
            onShopAction(entry);
        } else {
            window.location.href = '/shop';
        }
    };

    const handleRoleAction = (entry: ICosmeticPickerEntry) => {
        if (onRoleAction) {
            onRoleAction(entry);
        }
    };

    const tileGridClass = cn(
        'flex flex-row flex-wrap gap-3',
        slot === 'cardback' && 'justify-center gap-x-2.5 gap-y-3.5'
    );

    if (grouping === 'roleTier') {
        const buckets = new Map<RoleTierBucket, ICosmeticPickerEntry[]>();
        for (const entry of view.items) {
            const tier = deriveRoleTier(entry.catalog.roleGrants);
            const list = buckets.get(tier) ?? [];
            list.push(entry);
            buckets.set(tier, list);
        }

        return (
            <div className="flex flex-col gap-6">
                {ROLE_TIER_ORDER.map((tier) => {
                    const items = buckets.get(tier) ?? [];
                    if (items.length === 0) {
                        return null;
                    }
                    return (
                        <div key={tier}>
                            <h3 className="text-base font-semibold mb-3">
                                {ROLE_TIER_LABELS[tier]} {slotPlural(slot)}
                            </h3>
                            <div className={tileGridClass} role="grid" aria-label={`${tier} ${slot} picker`}>
                                {items.map((entry) => (
                                    <PickerTile
                                        key={entry.catalog.key}
                                        entry={entry}
                                        slot={slot}
                                        onEquip={handleEquip}
                                        onShopAction={handleShopAction}
                                        onRoleAction={handleRoleAction}
                                        hideRoleBadge={grouping === 'roleTier'}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <div className={tileGridClass} role="grid" aria-label={`${slot} picker`}>
            {view.items.map((entry) => (
                <PickerTile
                    key={entry.catalog.key}
                    entry={entry}
                    slot={slot}
                    onEquip={handleEquip}
                    onShopAction={handleShopAction}
                    onRoleAction={handleRoleAction}
                    hideRoleBadge={false}
                />
            ))}
        </div>
    );
}

interface PickerTileProps {
    entry: ICosmeticPickerEntry;
    slot: Slot;
    onEquip: (itemKey: string) => void;
    onShopAction: (entry: ICosmeticPickerEntry) => void;
    onRoleAction: (entry: ICosmeticPickerEntry) => void;
    hideRoleBadge?: boolean;
}

function PickerTile({ entry, slot, onEquip, onShopAction, onRoleAction, hideRoleBadge }: PickerTileProps): React.JSX.Element {
    const { catalog, status, equipped } = entry;
    const storageKey = catalog.assets.storageKey;
    const cdnUrl = storageKey !== undefined ? `${CDN_ENDPOINT_CATALOG}/${storageKey}` : undefined;
    const cta = STATUS_CTA[status];
    const isOwned = status === 'owned';
    const isShop = status === 'lockedByShop';
    const isRoleLocked = status === 'lockedByRole';
    const tileLabel = catalog.assets.label ?? catalog.key;

    const handleClick = () => {
        if (isOwned && !equipped) {
            onEquip(catalog.key);
        } else if (isShop) {
            onShopAction(entry);
        } else if (isRoleLocked) {
            onRoleAction(entry);
        }
    };

    if (slot === 'cardback') {
        return (
            <div className="relative">
                <CardBack
                    image={cdnUrl ?? ''}
                    source={tileLabel}
                    selected={equipped}
                    disabled={!isOwned}
                    onClick={handleClick}
                />
                <StatusBadge entry={entry} hideRoleBadge={hideRoleBadge} />
            </div>
        );
    }
    if (slot === 'avatar') {
        return (
            <div className="relative flex flex-col items-center">
                <button
                    type="button"
                    onClick={handleClick}
                    disabled={isOwned && equipped}
                    className={cn(
                        'flex items-center justify-center rounded-lg p-1.5 transition hover:scale-[1.03] hover:bg-white/10',
                        !isOwned && 'cursor-pointer opacity-70',
                        isOwned && equipped && 'cursor-default'
                    )}
                    aria-label={`${tileLabel} (${status})`}
                >
                    <PlayerAvatar
                        avatar={storageKey}
                        size={72}
                        borderClassName={equipped ? 'border-[3px] border-primary' : 'border-2 border-white/30'}
                    />
                </button>
                <StatusBadge entry={entry} hideRoleBadge={hideRoleBadge} />
            </div>
        );
    }

    return (
        <div className="relative flex flex-col items-center w-32 p-2 rounded-lg border border-white/15 bg-white/5">
            {cdnUrl !== undefined ? (
                <Image src={cdnUrl} alt={tileLabel} width={120} height={80} className="object-contain" />
            ) : (
                <div className="h-20 w-full flex items-center justify-center text-xs text-muted-foreground">
                    {tileLabel}
                </div>
            )}
            <button
                type="button"
                onClick={handleClick}
                disabled={isOwned && equipped}
                className={cn(
                    'mt-2 text-xs px-2 py-1 rounded',
                    isOwned && !equipped && 'bg-primary text-primary-foreground hover:bg-primary/90',
                    isOwned && equipped && 'bg-muted text-muted-foreground',
                    !isOwned && 'bg-white/10 text-foreground hover:bg-white/15'
                )}
            >
                {equipped ? 'Equipped' : cta}
            </button>
            <StatusBadge entry={entry} hideRoleBadge={hideRoleBadge} />
        </div>
    );
}

function StatusBadge({
    entry,
    hideRoleBadge = false,
}: {
    entry: ICosmeticPickerEntry;
    hideRoleBadge?: boolean;
}): React.JSX.Element | null {
    const { status, equipped, requiredRole, shopOffer } = entry;

    // Equipped wins regardless of status — covers both owned+equipped and
    // demoted-but-still-equipped (status='lockedByRole', equipped=true).
    if (equipped) {
        return (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary text-primary-foreground">
                Equipped
            </span>
        );
    }
    if (status === 'lockedByRole' && requiredRole !== undefined && !hideRoleBadge) {
        return (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-600 text-white">
                {requiredRole}
            </span>
        );
    }
    if (status === 'lockedByShop' && shopOffer) {
        const tone =
            shopOffer.affordability === 'affordable'
                ? 'bg-emerald-600'
                : shopOffer.affordability === 'almostThere'
                    ? 'bg-yellow-600'
                    : 'bg-red-700';
        return (
            <span className={cn('absolute -top-1 -right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold text-white', tone)}>
                {shopOffer.priceTix} Tix
            </span>
        );
    }
    if (status === 'lockedByAchievement') {
        return (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-700 text-white">
                Achievement
            </span>
        );
    }
    if (status === 'lockedByReward') {
        return (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-700 text-white">
                Earn
            </span>
        );
    }
    return null;
}

export default CosmeticPicker;
