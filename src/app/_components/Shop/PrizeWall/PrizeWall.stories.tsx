import type { Meta, StoryObj } from '@storybook/react';
import { PrizeWall } from './PrizeWall';
import type { IShopRotationView } from '@/app/_hooks/data/cosmetics';

const meta: Meta<typeof PrizeWall> = {
    title: 'Shop/PrizeWall/PrizeWall',
    component: PrizeWall,
    parameters: { layout: 'fullscreen' },
    decorators: [
        (Story) => (
            <div className="mx-auto max-w-6xl p-6">
                <Story />
            </div>
        ),
    ],
};
export default meta;
type Story = StoryObj<typeof PrizeWall>;

const fixture: IShopRotationView = {
    rotationId: 'dev:default',
    version: 1,
    startsAt: new Date(Date.now() - 3600_000).toISOString(),
    endsAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
    segments: {
        featured: ['cardback.azurite-sea'],
        standard: ['cardback.reign-of-the-jaffar'],
        premium: ['cardback.whispers-in-the-well'],
    },
    items: [
        { itemKey: 'cardback.azurite-sea', priceTix: 100, perUserLimit: 1, perUserPurchased: 0, perUserRemaining: 1, soldCount: 12, affordability: 'affordable' },
        { itemKey: 'cardback.reign-of-the-jaffar', priceTix: 500, perUserLimit: 1, perUserPurchased: 0, perUserRemaining: 1, soldCount: 5, affordability: 'almostThere' },
        { itemKey: 'cardback.whispers-in-the-well', priceTix: 2000, perUserLimit: 1, perUserPurchased: 0, perUserRemaining: 1, soldCount: 1, affordability: 'premium' },
    ],
};

export const Default: Story = {
    args: { rotationOverride: fixture, walletBalanceOverride: 600 },
};

export const Owned: Story = {
    name: 'All owned / limit reached',
    args: {
        rotationOverride: {
            ...fixture,
            items: fixture.items.map((item) => ({ ...item, perUserRemaining: 0, perUserPurchased: 1 })),
        },
        walletBalanceOverride: 600,
    },
};

export const NoRotation: Story = {
    name: 'No active rotation',
    args: { rotationOverride: undefined, walletBalanceOverride: 0 },
};
