import type { Meta, StoryObj } from '@storybook/react';
import RankedProgressSummary from './RankedProgressSummary';
import { RankTier } from '@/app/_constants/rankingTypes';
import type { IRankingTierConfig } from '@/app/_constants/rankingTypes';

const baseTierConfig: IRankingTierConfig = {
    tierProgression: [
        { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: false },
        { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 100, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: false },
        { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 200, winPoints: 12, lossPoints: -8, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 400, winPoints: 14, lossPoints: -10, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 500, winPoints: 14, lossPoints: -10, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 600, winPoints: 14, lossPoints: -10, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 700, winPoints: 14, lossPoints: -10, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 800, winPoints: 16, lossPoints: -12, canDeRank: true, hasStreakBonus: true },
        { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1000, winPoints: 0, lossPoints: 0, canDeRank: false, hasStreakBonus: false },
    ],
    streakBonuses: [
        { consecutiveWins: 3, bonusPoints: 5 },
        { consecutiveWins: 5, bonusPoints: 10 },
    ],
    version: 1,
    isActive: true,
    validFrom: '2025-01-01T00:00:00.000Z',
    validTo: '2025-12-31T23:59:59.000Z',
    setId: 'set-001',
};

const meta: Meta<typeof RankedProgressSummary> = {
    title: 'SharedComponents/RankedProgressSummary',
    component: RankedProgressSummary,
    parameters: {
        layout: 'padded',
    },
};
export default meta;
type Story = StoryObj<typeof RankedProgressSummary>;

export const WinSameTier: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1000, rd: 100, vol: 0.06 },
            mmrAfter: { rating: 1016, rd: 95, vol: 0.06 },
            pointsBefore: 606,
            pointsAfter: 616,
            tierBefore: { tier: RankTier.LoreSeeker, subTier: 3 },
            tierAfter: { tier: RankTier.LoreSeeker, subTier: 3 },
            streakBefore: 2,
            streakAfter: 3,
            isMasterIllumineer: false,
        },
        tierConfig: baseTierConfig,
        isWin: true,
    },
};

export const WinSameTierNoTierConfig: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1000, rd: 100, vol: 0.06 },
            mmrAfter: { rating: 1016, rd: 95, vol: 0.06 },
            pointsBefore: 606,
            pointsAfter: 616,
            tierBefore: { tier: RankTier.LoreSeeker, subTier: 3 },
            tierAfter: { tier: RankTier.LoreSeeker, subTier: 3 },
            streakBefore: 2,
            streakAfter: 3,
            isMasterIllumineer: false,
        },
        tierConfig: null,
        isWin: true,
    },
};

export const LossSameTier: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1000, rd: 100, vol: 0.06 },
            mmrAfter: { rating: 984, rd: 95, vol: 0.06 },
            pointsBefore: 616,
            pointsAfter: 606,
            tierBefore: { tier: RankTier.LoreSeeker, subTier: 3 },
            tierAfter: { tier: RankTier.LoreSeeker, subTier: 3 },
            streakBefore: 3,
            streakAfter: 0,
            isMasterIllumineer: false,
        },
        tierConfig: baseTierConfig,
        isWin: false,
    },
};

export const Promotion: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1010, rd: 95, vol: 0.06 },
            mmrAfter: { rating: 1025, rd: 90, vol: 0.06 },
            pointsBefore: 645,
            pointsAfter: 655,
            tierBefore: { tier: RankTier.LoreSeeker, subTier: 3 },
            tierAfter: { tier: RankTier.LoreSeeker, subTier: 4 },
            streakBefore: 1,
            streakAfter: 2,
            isMasterIllumineer: false,
        },
        tierConfig: baseTierConfig,
        isWin: true,
    },
};

export const Demotion: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 990, rd: 100, vol: 0.06 },
            mmrAfter: { rating: 975, rd: 105, vol: 0.06 },
            pointsBefore: 402,
            pointsAfter: 390,
            tierBefore: { tier: RankTier.LoreSeeker, subTier: 1 },
            tierAfter: { tier: RankTier.GlimmerCaller, subTier: 1 },
            streakBefore: 0,
            streakAfter: 0,
            isMasterIllumineer: false,
        },
        tierConfig: baseTierConfig,
        isWin: false,
    },
};

export const MasterIllumineerUp: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1500, rd: 80, vol: 0.06 },
            mmrAfter: { rating: 1520, rd: 75, vol: 0.06 },
            isMasterIllumineer: true,
            masterRankBefore: 5,
            masterRankAfter: 3,
        },
        tierConfig: null,
        isWin: true,
    },
};

export const MasterIllumineerDown: Story = {
    args: {
        snapshot: {
            mmrBefore: { rating: 1520, rd: 75, vol: 0.06 },
            mmrAfter: { rating: 1500, rd: 80, vol: 0.06 },
            isMasterIllumineer: true,
            masterRankBefore: 3,
            masterRankAfter: 5,
        },
        tierConfig: null,
        isWin: false,
    },
};
