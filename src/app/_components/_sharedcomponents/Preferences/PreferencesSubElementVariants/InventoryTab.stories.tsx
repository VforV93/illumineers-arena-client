import type { Meta, StoryObj } from '@storybook/react';
import InventoryTab from './InventoryTab';

const meta: Meta<typeof InventoryTab> = {
    title: 'SharedComponents/Preferences/InventoryTab',
    component: InventoryTab,
    parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof InventoryTab>;
export const Default: Story = {};
