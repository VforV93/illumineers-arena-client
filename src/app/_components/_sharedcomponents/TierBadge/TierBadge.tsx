import React from 'react';
import { RankTier, TIER_COLORS, subTierToRoman } from '@/app/_constants/rankingTypes';

interface TierBadgeProps {
    tier: RankTier;
    subTier: number | null;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
};

const TierBadge: React.FC<TierBadgeProps> = ({ tier, subTier, size = 'md', className = '' }) => {
    const color = TIER_COLORS[tier] ?? '#8B8B8B';
    const roman = subTierToRoman(subTier);

    return (
        <div
            className={`inline-flex items-center justify-center rounded-full border-2 font-bold ${sizeClasses[size]} ${className}`}
            style={{ borderColor: color, color: color, backgroundColor: `${color}20` }}
            title={`${tier}${subTier ? ` - ${subTier}` : ''}`}
        >
            {roman}
        </div>
    );
};

export default TierBadge;
