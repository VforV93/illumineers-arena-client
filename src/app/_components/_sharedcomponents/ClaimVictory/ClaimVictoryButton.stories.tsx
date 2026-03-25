import type { Meta, StoryObj } from '@storybook/react';
import { ClaimVictoryButton } from './ClaimVictoryButton';

const meta: Meta<typeof ClaimVictoryButton> = {
    title: 'SharedComponents/ClaimVictoryButton',
    component: ClaimVictoryButton,
    parameters: {
        layout: 'centered',
        backgrounds: { default: 'dark' },
    },
    tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ClaimVictoryButton>;

export const CanClaim: Story = {
    args: {
        deadline: Date.now() + 4 * 60 * 1000 + 30 * 1000,
        onClaim: () => alert('Claim Victory clicked'),
        asTarget: false,
    },
};

export const CanClaimCompact: Story = {
    args: {
        deadline: Date.now() + 4 * 60 * 1000 + 30 * 1000,
        onClaim: () => alert('Claim Victory clicked'),
        compact: true,
    },
};

export const NoDeadline: Story = {
    args: {
        deadline: null,
        onClaim: () => alert('Claim Victory clicked'),
        asTarget: false,
    },
};

export const AsTarget: Story = {
    args: {
        deadline: Date.now() + 4 * 60 * 1000,
        onClaim: () => {},
        asTarget: true,
    },
};
