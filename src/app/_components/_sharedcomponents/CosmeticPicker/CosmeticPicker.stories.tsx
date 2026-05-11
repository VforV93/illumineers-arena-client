import type { Meta, StoryObj } from '@storybook/react';
import { DEFAULT_CARDBACK_STORAGE_KEY } from '@/app/_constants/defaultCardback';
import { CosmeticPicker } from './CosmeticPicker';
import type { ICosmeticPickerView } from '@/app/_hooks/data/cosmetics';
import { Role } from '@/app/_utils/roleUtils';


const meta: Meta<typeof CosmeticPicker> = {
    title: 'SharedComponents/CosmeticPicker',
    component: CosmeticPicker,
    parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CosmeticPicker>;

const avatarFixture: ICosmeticPickerView = {
    slot: 'avatar',
    items: [
        {
            catalog: { key: 'avatar.common.001', slot: 'avatar', rarity: 'common', tags: [], assets: { storageKey: 'avatar/common/115_tfc/avatar.webp', label: 'Common 1' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 1, createdAt: '2026-01-01' },
            status: 'owned', equipped: true,
        },
        {
            catalog: { key: 'avatar.common.002', slot: 'avatar', rarity: 'common', tags: [], assets: { storageKey: 'avatar/common/190_tfc/avatar.webp', label: 'Common 2' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 2, createdAt: '2026-01-01' },
            status: 'owned', equipped: false,
        },
        {
            catalog: { key: 'avatar.legendary.001', slot: 'avatar', rarity: 'legendary', tags: [], assets: { storageKey: 'avatar/legendary/profile-1.webp', label: 'Legendary 1' }, enabled: true, roleGrants: [Role.Legendary], displayOrder: 13, createdAt: '2026-01-01' },
            status: 'lockedByRole', equipped: false, requiredRole: Role.Legendary,
        },
        {
            catalog: { key: 'avatar.event.001', slot: 'avatar', rarity: 'epic', tags: [], assets: { storageKey: 'avatar/event/profile-1.webp', label: 'Event' }, enabled: true, displayOrder: 50, createdAt: '2026-01-01' },
            status: 'lockedByShop', equipped: false,
            shopOffer: { rotationId: 'dev:default', priceTix: 100, affordability: 'affordable', perUserRemaining: 1 },
        },
        {
            catalog: { key: 'avatar.achievement.first-win', slot: 'avatar', rarity: 'epic', tags: ['achievement:first-win'], assets: { storageKey: 'avatar/achievement/first-win.webp', label: 'First Win' }, enabled: true, displayOrder: 60, createdAt: '2026-01-01' },
            status: 'lockedByAchievement', equipped: false, achievementId: 'first-win',
        },
        {
            catalog: { key: 'avatar.weekly.tier3', slot: 'avatar', rarity: 'rare', tags: [], assets: { storageKey: 'avatar/weekly/tier3.webp', label: 'Weekly Tier 3' }, enabled: true, displayOrder: 70, createdAt: '2026-01-01' },
            status: 'lockedByReward', equipped: false, rewardSource: 'weeklyReward',
        },
        {
            catalog: { key: 'avatar.enchanted.001', slot: 'avatar', rarity: 'mythic', tags: [], assets: { storageKey: 'avatar/enchanted/profile-1.webp', label: 'Enchanted 1' }, enabled: true, roleGrants: [Role.Enchanted, Role.Iconic, Role.SuperMod], displayOrder: 100, createdAt: '2026-01-01' },
            status: 'lockedByRole', equipped: false, requiredRole: Role.Enchanted,
        },
    ],
};

export const AvatarSlot: Story = { args: { slot: 'avatar', viewOverride: avatarFixture } };

export const AvatarSlotGrouped: Story = {
    args: {
        slot: 'avatar',
        viewOverride: avatarFixture,
        grouping: 'roleTier',
    },
};

export const CardbackSlot: Story = {
    args: {
        slot: 'cardback',
        viewOverride: {
            slot: 'cardback',
            items: [
                {
                    catalog: { key: 'cardback.default', slot: 'cardback', rarity: 'common', tags: [], assets: { storageKey: DEFAULT_CARDBACK_STORAGE_KEY, label: 'Default' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 1, createdAt: '2026-01-01' },
                    status: 'owned', equipped: true,
                },
                {
                    catalog: { key: 'cardback.azurite-sea', slot: 'cardback', rarity: 'legendary', tags: [], assets: { storageKey: 'cardback/set/azs.webp', label: 'Azurite Sea' }, enabled: true, roleGrants: [Role.Legendary], displayOrder: 4, createdAt: '2026-01-01' },
                    status: 'lockedByShop', equipped: false,
                    shopOffer: { rotationId: 'dev:default', priceTix: 100, affordability: 'affordable', perUserRemaining: 1 },
                },
            ],
        },
    },
};
