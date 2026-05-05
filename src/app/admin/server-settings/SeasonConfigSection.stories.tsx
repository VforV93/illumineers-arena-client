import type { Meta, StoryObj } from '@storybook/react';
import { SeasonConfigSection } from './SeasonConfigSection';

const SAMPLE_SEASON_CONFIG = {
    endReward: {
        enabled: true,
        tixByTier: { '0': 250, '1': 500, '2': 1000, '3': 1750, '4': 2500 },
    },
};

const meta: Meta<typeof SeasonConfigSection> = {
    title: 'Admin/SeasonConfigSection',
    component: SeasonConfigSection,
    parameters: {
        layout: 'padded',
        backgrounds: { default: 'dark' },
    },
    args: {
        config: SAMPLE_SEASON_CONFIG,
    },
};

export default meta;

type Story = StoryObj<typeof SeasonConfigSection>;

export const Default: Story = {};

export const RewardsDisabled: Story = {
    args: {
        config: {
            endReward: { ...SAMPLE_SEASON_CONFIG.endReward, enabled: false },
        },
    },
};
