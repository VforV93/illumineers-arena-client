import type { Meta, StoryObj } from '@storybook/react';
import { PurchaseConfirmDialog } from './PurchaseConfirmDialog';

const meta: Meta<typeof PurchaseConfirmDialog> = {
    title: 'Shop/PrizeWall/PurchaseConfirmDialog',
    component: PurchaseConfirmDialog,
    parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof PurchaseConfirmDialog>;

const baseArgs = {
    open: true,
    itemKey: 'cardback.azurite-sea',
    itemLabel: 'Azurite Sea',
    priceTix: 100,
    currentBalance: 500,
    isPurchasing: false,
    onConfirm: () => undefined,
    onCancel: () => undefined,
};

export const Affordable: Story = { args: baseArgs };
export const Insufficient: Story = { args: { ...baseArgs, currentBalance: 50 } };
export const Purchasing: Story = { args: { ...baseArgs, isPurchasing: true } };
export const Error: Story = { args: { ...baseArgs, errorMessage: 'Price changed: expected 100, actual 120' } };
