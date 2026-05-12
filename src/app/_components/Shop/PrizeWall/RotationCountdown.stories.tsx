import type { Meta, StoryObj } from '@storybook/react';
import { RotationCountdown } from './RotationCountdown';

const meta: Meta<typeof RotationCountdown> = {
    title: 'Shop/PrizeWall/RotationCountdown',
    component: RotationCountdown,
    parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof RotationCountdown>;

export const TwoDays: Story = { args: { endsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() } };
export const Soon: Story = { args: { endsAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() } };
export const Ended: Story = { args: { endsAt: new Date(Date.now() - 60 * 1000).toISOString() } };
