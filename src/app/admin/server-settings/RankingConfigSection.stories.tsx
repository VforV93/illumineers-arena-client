import type { Meta, StoryObj } from '@storybook/react';
import { RankingConfigSection } from './RankingConfigSection';
import { RankTier } from '@/app/_constants/rankingTypes';

// Storybook-only fixture data. Storybook is offline and cannot call the backend.
// These values do NOT affect the production app — the real RankingConfigSection
// always receives its props from the live tierConfig returned by GET /get-ranking.
const SAMPLE_TIER_PROGRESSION = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 3, pointsThreshold: 60, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 4, pointsThreshold: 110, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 2, pointsThreshold: 210, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 3, pointsThreshold: 260, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 4, pointsThreshold: 320, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 455, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 530, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 650, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 770, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 2, pointsThreshold: 920, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 3, pointsThreshold: 1070, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 4, pointsThreshold: 1300, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0, lossPoints: 0, canDeRank: false, hasStreakBonus: false },
];

const SAMPLE_STREAK_BONUSES = [
    { consecutiveWins: 2, bonusPoints: 3 },
    { consecutiveWins: 3, bonusPoints: 6 },
    { consecutiveWins: 4, bonusPoints: 9 },
    { consecutiveWins: 5, bonusPoints: 12 },
];

const meta: Meta<typeof RankingConfigSection> = {
    title: 'Admin/RankingConfigSection',
    component: RankingConfigSection,
    parameters: {
        layout: 'padded',
        backgrounds: { default: 'dark' },
    },
    args: {
        tierProgression: SAMPLE_TIER_PROGRESSION,
        streakBonuses: SAMPLE_STREAK_BONUSES,
        version: 1,
        isActive: true,
        validFrom: '2026-05-10T00:00:00.000Z',
        validTo: '2026-07-13T00:00:00.000Z',
        setId: 'set12',
        onReload: async () => {
            await new Promise((resolve) => setTimeout(resolve, 800));
        },
    },
};

export default meta;

type Story = StoryObj<typeof RankingConfigSection>;

export const Default: Story = {};

export const ReloadError: Story = {
    args: {
        onReload: async () => {
            await new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Backend returned 500')), 800)
            );
        },
    },
};

export const EmptyConfig: Story = {
    args: {
        tierProgression: [],
        streakBonuses: [],
        validFrom: '2026-05-10T00:00:00.000Z',
        validTo: '2026-07-13T00:00:00.000Z',
        setId: 'set12',
    },
};
