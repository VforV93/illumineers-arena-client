import type { Meta, StoryObj } from '@storybook/react';
import { WeeklyRewardConfigSection } from './WeeklyRewardConfigSection';

const SAMPLE_WEEKLY_CONFIG = {
    enabled: true,
    eligibleMatchmakingTypes: ['Ranked'],
    gamesThresholds: [
        { minGames: 0,   multiplier: 0 },
        { minGames: 50,  multiplier: 1.0 },
        { minGames: 150, multiplier: 1.2 },
    ],
    tixByTierAndSubTier: [
        { tier: 0, subTier: 1, tix: 30 },
        { tier: 0, subTier: 2, tix: 50 },
        { tier: 0, subTier: 3, tix: 70 },
        { tier: 0, subTier: 4, tix: 90 },
        { tier: 1, subTier: 1, tix: 100 },
        { tier: 1, subTier: 2, tix: 130 },
        { tier: 1, subTier: 3, tix: 160 },
        { tier: 1, subTier: 4, tix: 200 },
        { tier: 2, subTier: 1, tix: 200 },
        { tier: 2, subTier: 2, tix: 250 },
        { tier: 2, subTier: 3, tix: 300 },
        { tier: 2, subTier: 4, tix: 370 },
        { tier: 3, subTier: 1, tix: 350 },
        { tier: 3, subTier: 2, tix: 420 },
        { tier: 3, subTier: 3, tix: 500 },
        { tier: 3, subTier: 4, tix: 600 },
        { tier: 4, subTier: null, tix: 800 },
    ],
    miTopRewards: [
        { topPercent: 5,  tix: 2000 },
        { topPercent: 10, tix: 1500 },
        { topPercent: 25, tix: 1200 },
        { topPercent: 50, tix: 1000 },
    ],
    modeMultipliers: { bestOfThree: 1.1 },
};

const meta: Meta<typeof WeeklyRewardConfigSection> = {
    title: 'Admin/WeeklyRewardConfigSection',
    component: WeeklyRewardConfigSection,
    parameters: {
        layout: 'padded',
        backgrounds: { default: 'dark' },
    },
    args: {
        config: SAMPLE_WEEKLY_CONFIG,
    },
};

export default meta;

type Story = StoryObj<typeof WeeklyRewardConfigSection>;

export const Default: Story = {};

export const Disabled: Story = {
    args: {
        config: { ...SAMPLE_WEEKLY_CONFIG, enabled: false },
    },
};

export const NoMiTopRewards: Story = {
    args: {
        config: { ...SAMPLE_WEEKLY_CONFIG, miTopRewards: undefined },
    },
};

export const NoModeMultipliers: Story = {
    args: {
        config: { ...SAMPLE_WEEKLY_CONFIG, modeMultipliers: undefined },
    },
};
