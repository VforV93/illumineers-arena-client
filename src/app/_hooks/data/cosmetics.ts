import { apiClient } from './apiClient';
import { Role } from '@/app/_utils/roleUtils';
import type { DiceCustomization } from '@/app/_constants/diceCustomization';

export type Slot = 'avatar' | 'cardback' | 'title' | 'banner' | 'background' | 'dice';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type AffordabilityBucket = 'affordable' | 'almostThere' | 'premium';
export type PickerStatus =
    | 'owned'
    | 'lockedByRole'
    | 'lockedByShop'
    | 'lockedByAchievement'
    | 'lockedByReward';

export interface ICatalogItem {
    _id?: string;
    key: string;
    slot: Slot;
    rarity: Rarity;
    tags: string[];
    assets: { storageKey?: string; label?: string; dice?: DiceCustomization };
    enabled: boolean;
    roleGrants?: Role[];
    displayOrder?: number;
    createdAt: string;
    updatedAt?: string;
}

export interface ICosmeticPickerEntry {
    catalog: ICatalogItem;
    status: PickerStatus;
    equipped: boolean;
    requiredRole?: Role;
    shopOffer?: {
        rotationId: string;
        priceTix: number;
        affordability: AffordabilityBucket;
        perUserRemaining: number;
    };
    achievementId?: string;
    rewardSource?: 'weeklyReward' | 'seasonReward';
}

export interface ICosmeticPickerView {
    slot: Slot;
    items: ICosmeticPickerEntry[];
}

export type GrantSource =
    | 'default'
    | 'weeklyReward'
    | 'seasonReward'
    | 'rolePerk'
    | 'shopPurchase'
    | 'achievement'
    | 'adminGrant';

export interface IInventoryItem {
    itemKey: string;
    source: GrantSource;
    grantedAt: string;
    context: Record<string, unknown>;
    dedupKey: string;
    qty?: number;
}

export interface IUserInventory {
    userId: string;
    items: IInventoryItem[];
    equipped: Partial<Record<Slot, string>>;
    updatedAt: string;
}

export interface IShopOffer {
    itemKey: string;
    priceTix: number;
    perUserLimit: number;
    perUserPurchased: number;
    perUserRemaining: number;
    soldCount: number;
    totalLimit?: number;
    affordability: AffordabilityBucket;
}

export interface IShopRotationView {
    rotationId: string;
    version: number;
    startsAt: string;
    endsAt: string;
    segments: { featured: string[]; standard: string[]; premium: string[] };
    items: IShopOffer[];
}

export interface IShopPurchase {
    userId: string;
    rotationId: string;
    itemKey: string;
    priceTix: number;
    dedupKey: string;
    createdAt: string;
}

export const getCosmeticPicker = async (slot: Slot): Promise<ICosmeticPickerView> => {
    return apiClient.get<ICosmeticPickerView>(`/cosmetics/picker?slot=${encodeURIComponent(slot)}`);
};

export const getInventory = async (): Promise<IUserInventory> => {
    return apiClient.get<IUserInventory>('/inventory');
};

export const equipItemOnServer = async (slot: Slot, itemKey: string): Promise<{ success: boolean }> => {
    return apiClient.post<{ success: boolean }>('/inventory/equip', { slot, itemKey });
};

export const getCatalog = async (slot?: Slot): Promise<{ items: ICatalogItem[] }> => {
    const qs = slot !== undefined ? `?slot=${encodeURIComponent(slot)}` : '';
    return apiClient.get<{ items: ICatalogItem[] }>(`/catalog${qs}`);
};

export const getShopRotation = async (): Promise<IShopRotationView> => {
    return apiClient.get<IShopRotationView>('/prize-wall/rotation');
};

export interface IPurchaseResponse {
    success: boolean;
    idempotent?: boolean;
    purchase?: IShopPurchase;
    code?: string;
    message?: string;
}

export const purchaseShopItem = async (itemKey: string, expectedPriceTix: number, rotationVersion: number): Promise<IPurchaseResponse> => {
    return apiClient.post<IPurchaseResponse>('/prize-wall/purchase', { itemKey, expectedPriceTix, rotationVersion });
};

export const refreshCatalog = async (): Promise<{ success: boolean; count: number }> => {
    return apiClient.post<{ success: boolean; count: number }>('/admin/catalog/refresh', {});
};
