import type { Meta, StoryObj } from '@storybook/react';
import TierBadge from './TierBadge';
import { RankTier } from '@/app/_constants/rankingTypes';

const meta: Meta<typeof TierBadge> = {
    title: 'Shared/TierBadge',
    component: TierBadge,
    argTypes: {
        tier: { control: 'select', options: Object.values(RankTier) },
        subTier: { control: 'select', options: [1, 2, 3, 4, null] },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
    },
};

export default meta;
type Story = StoryObj<typeof TierBadge>;

export const InkInitiate: Story = { args: { tier: RankTier.InkInitiate, subTier: 1 } };
export const GlimmerCaller: Story = { args: { tier: RankTier.GlimmerCaller, subTier: 3 } };
export const LoreSeeker: Story = { args: { tier: RankTier.LoreSeeker, subTier: 2 } };
export const IlluminaryAdept: Story = { args: { tier: RankTier.IlluminaryAdept, subTier: 4 } };
export const MasterIllumineer: Story = { args: { tier: RankTier.MasterIllumineer, subTier: null } };

export const MasterIllumineerRanked: Story = {
    args: { tier: RankTier.MasterIllumineer, subTier: null, rank: 1, size: 'lg' },
};

export const RankNumbers: Story = {
    render: () => (
        <div className="flex flex-col gap-4">
            <div className="flex gap-3 items-center">
                {[1, 100, 9999, 99999].map((rank) => (
                    <TierBadge key={rank} tier={RankTier.MasterIllumineer} subTier={null} rank={rank} size="lg" />
                ))}
            </div>
            <div className="flex gap-3 items-center">
                {[1, 100, 9999, 99999].map((rank) => (
                    <TierBadge key={rank} tier={RankTier.MasterIllumineer} subTier={null} rank={rank} size="md" />
                ))}
            </div>
            <div className="flex gap-3 items-center">
                {[1, 100, 9999, 99999].map((rank) => (
                    <TierBadge key={rank} tier={RankTier.MasterIllumineer} subTier={null} rank={rank} size="sm" />
                ))}
            </div>
        </div>
    ),
};

export const AllTiers: Story = {
    render: () => (
        <div className="flex flex-wrap gap-3 items-center">
            {Object.values(RankTier).map((tier) => (
                <TierBadge key={tier} tier={tier} subTier={tier === RankTier.MasterIllumineer ? null : 1} size="lg" />
            ))}
        </div>
    ),
};

export const AllSizes: Story = {
    render: () => (
        <div className="flex gap-3 items-center">
            <TierBadge tier={RankTier.GlimmerCaller} subTier={2} size="sm" />
            <TierBadge tier={RankTier.GlimmerCaller} subTier={2} size="md" />
            <TierBadge tier={RankTier.GlimmerCaller} subTier={2} size="lg" />
        </div>
    ),
};
