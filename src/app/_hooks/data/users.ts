// User-related API helpers, grouped under the data layer

import { IUser, Preferences } from '@/app/_contexts/UserTypes';
import { apiClient } from './apiClient';
import { Role } from '@/app/_utils/roleUtils';

export const getUserFromServer = async (): Promise<{ id: string, username: string, showWelcomeMessage: boolean, createdAt?: string, preferences: Preferences, role: Role }> => {
    try {
        const result = await apiClient.post<{ user: { id: string, username: string, showWelcomeMessage: boolean, createdAt?: string, preferences: Preferences, role: Role } }>('/get-user');

        return result.user;
    } catch (error) {
        console.log(error);
        throw error;
    }
};

export const getUsernameChangeInfoFromServer = async (): Promise<{
    canChange: boolean;
    message: string;
    typeOfMessage: string;
}> => {
    try {

        const data = await apiClient.get<{ result: { canChange: boolean, message: string, typeOfMessage: string, nextChangeAllowedAt?: string } }>('/get-change-username-info');

        // Format a detailed message with the date if available
        let formattedMessage = data.result.message || '';
        if (data.result.nextChangeAllowedAt) {
            const date = new Date(data.result.nextChangeAllowedAt);
            const formattedDate = date.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            formattedMessage += ` (on ${formattedDate})`;
        }

        return {
            canChange: data.result.canChange,
            message: formattedMessage,
            typeOfMessage: data.result.typeOfMessage
        };
    } catch (error) {
        console.error('Error getting username change information:', error);
        throw error;
    }
};

export const setUsernameOnServer = async (username: string): Promise<string> => {
    try {
        const payload = {
            newUsername: username,
        };

        const result = await apiClient.post<{ username: string }>('/change-username', payload);
        return result.username;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const setAvatarOnServer = async (avatar: string): Promise<string> => {
    try {
        const payload = {
            newAvatar: avatar,
        };

        const result = await apiClient.post<{ avatar: string }>('/change-avatar', payload);
        return result.avatar;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const setCardbackOnServer = async (cardback: string): Promise<string> => {
    try {
        const payload = {
            newCardback: cardback,
        };

        const result = await apiClient.post<{ cardback: string }>('/change-cardback', payload);
        return result.cardback;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export type AssetType = 'profile' | 'cardback';

export interface AssetCatalogEntry {
    id: string;
    type: AssetType;
    order: number;
    storageKey: string;
    label?: string;
    allowedRoles: Role[];
    redeemable: boolean;
    priceTix?: number;
    enabled: boolean;
}

export interface AssetCatalogBucket {
    /** Equippable now: enabled, non-redeemable, role allowed. */
    available: AssetCatalogEntry[];
    /** Exists in the catalog but the caller's role can't equip it — render disabled. */
    roleLocked: AssetCatalogEntry[];
    /** Redeemable-only — reserved for the future redeem flow. */
    locked: AssetCatalogEntry[];
}

export interface AssetCatalogResponse {
    profile: AssetCatalogBucket;
    cardback: AssetCatalogBucket;
}

export const getAssetsCatalog = async (): Promise<AssetCatalogResponse> => {
    try {
        return await apiClient.get<AssetCatalogResponse>('/assets/catalog');
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const setWelcomeUpdateMessage = async (): Promise<boolean> => {
    try {

        const result = await apiClient.post<boolean>('/toggle-welcome-message');
        return result;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export interface KofiLinkStatus {
    linked: boolean;
    kofiEmail: string | null;
    tierName: string | null;
    isActive: boolean;
}

export const getKofiLinkStatus = async (): Promise<KofiLinkStatus> => {
    try {
        return await apiClient.get<KofiLinkStatus>('/kofi-link-status');
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const linkKofiEmail = async (kofiEmail: string): Promise<{ success: boolean; linked: boolean; pendingApplied: boolean; role?: Role }> => {
    try {
        return await apiClient.post<{ success: boolean; linked: boolean; pendingApplied: boolean; role?: Role }>('/link-kofi-email', { kofiEmail });
    } catch (error) {
        console.error(error);
        throw error;
    }
};

