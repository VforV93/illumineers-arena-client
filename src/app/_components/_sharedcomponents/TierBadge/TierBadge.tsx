import React from 'react';
import Image from 'next/image';
import { RankTier, subTierToRoman } from '@/app/_constants/rankingTypes';

interface TierBadgeProps {
    tier: RankTier;
    subTier: number | null;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const TIER_BADGE_IMAGES: Record<RankTier, string> = {
    [RankTier.InkInitiate]: '/lorcana/badges/first.png',
    [RankTier.GlimmerCaller]: '/lorcana/badges/bronze.png',
    [RankTier.LoreSeeker]: '/lorcana/badges/silver.png',
    [RankTier.IlluminaryAdept]: '/lorcana/badges/gold.png',
    [RankTier.MasterIllumineer]: '/lorcana/badges/platinum.png',
};

/** Glow per tier using CSS filter drop-shadow(x y blur color) */
const TIER_GLOW: Record<RankTier, string> = {
    [RankTier.InkInitiate]: '0 0 6px rgba(189, 108, 169, 0.7)',
    [RankTier.GlimmerCaller]: '0 0 7px rgba(176,100,30,0.8)',
    [RankTier.LoreSeeker]: '0 0 7px rgba(160,160,175,0.8)',
    [RankTier.IlluminaryAdept]: '0 0 8px rgba(255,200,30,0.85)',
    [RankTier.MasterIllumineer]: '0 0 10px rgba(76, 153, 246, 0.9)',
};

const sizePx = {
    sm: 24,
    md: 40,
    lg: 56,
};

const textSizeClasses = {
    sm: 'text-[8px]',
    md: 'text-[11px]',
    lg: 'text-sm',
};

const TierBadge: React.FC<TierBadgeProps> = ({ tier, subTier, size = 'md', className = '' }) => {
    const imageSrc = TIER_BADGE_IMAGES[tier];
    const roman = subTierToRoman(subTier);
    const px = sizePx[size];
    const glow = TIER_GLOW[tier];

    return (
        <div
            className={`relative inline-flex items-end justify-center rounded-full ${className}`}
            style={{ width: px, height: px, filter: `drop-shadow(${glow})` }}
            title={`${tier}${subTier ? ` - ${subTier}` : ''}`}
        >
            <Image
                src={imageSrc}
                alt={tier}
                width={px}
                height={px}
                className="object-contain"
            />
            {roman && (
                <span
                    className={`absolute bottom-0 right-0 font-bold leading-none text-white drop-shadow ${textSizeClasses[size]}`}
                >
                    {roman}
                </span>
            )}
        </div>
    );
};

export default TierBadge;
