import type { Meta, StoryObj } from '@storybook/react';
import { PrizeWallItemCard } from './PrizeWallItemCard';

const meta: Meta<typeof PrizeWallItemCard> = {
    title: 'Shop/PrizeWall/PrizeWallItemCard',
    component: PrizeWallItemCard,
    parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof PrizeWallItemCard>;

const baseArgs = {
    itemKey: 'cardback.azurite-sea',
    label: 'Azurite Sea',
    storageKey: 'cardbacks/card-back-4.webp',
    priceTix: 100,
    perUserRemaining: 1,
    isPurchasing: false,
    onBuy: () => undefined,
};

export const Affordable: Story = { args: { ...baseArgs, affordability: 'affordable' } };
export const AlmostThere: Story = { args: { ...baseArgs, affordability: 'almostThere', priceTix: 500 } };
export const Premium: Story = { args: { ...baseArgs, affordability: 'premium', priceTix: 2000 } };
export const Owned: Story = { args: { ...baseArgs, affordability: 'affordable', owned: true } };
export const SoldOut: Story = { args: { ...baseArgs, affordability: 'affordable', perUserRemaining: 0 } };
