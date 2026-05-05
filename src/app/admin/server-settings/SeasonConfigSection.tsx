'use client';

import React from 'react';
import type { ISeasonConfig } from '@/app/_constants/rankingTypes';
import { NUMERIC_TIER_TO_RANK_TIER, TIER_COLORS } from '@/app/_constants/rankingTypes';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';

export interface SeasonConfigSectionProps {
    config: ISeasonConfig;
}

export function SeasonConfigSection({ config }: SeasonConfigSectionProps) {
    const { endReward } = config;

    return (
        <div className="space-y-4 pt-4 border-t border-white/10">
            {/* Header */}
            <div>
                <h3 className="text-base font-semibold text-white">Season Configuration</h3>
                <p className="text-xs text-white/50 mt-0.5">Loaded from DB at startup.</p>
            </div>

            {/* Soft reset rule — fixed, informational */}
            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-1.5">
                    Soft Reset Rule (fixed)
                </p>
                <p className="text-xs text-white/70 leading-relaxed">
                    Drop one tier · Sub-tier I · Streak reset to 0 · MMR untouched
                </p>
            </div>

            {/* Season-end rewards */}
            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 space-y-2 overflow-x-auto">
                <div className="flex items-center gap-2 mb-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-white/50">
                        Season-End Rewards
                    </p>
                    <span className={`text-[11px] font-semibold rounded px-1.5 py-0.5 ${endReward.enabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                        {endReward.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                </div>
                <table className="w-full text-xs text-white/80 border-collapse">
                    <thead>
                        <tr className="text-white/40 text-left">
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Tier</th>
                            <th className="pb-1.5 font-medium whitespace-nowrap">Tix</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Object.entries(endReward.tixByTier)
                            .sort(([a], [b]) => Number(a) - Number(b))
                            .map(([numericKey, tix]) => {
                                const rankTier = NUMERIC_TIER_TO_RANK_TIER[Number(numericKey)];
                                const color = rankTier ? TIER_COLORS[rankTier] : '#8B8B8B';
                                return (
                                    <tr key={numericKey} className="border-t border-white/5">
                                        <td className="py-1.5 pr-3">
                                            <div className="flex items-center gap-1.5">
                                                {rankTier && <TierBadge tier={rankTier} subTier={null} size="sm" />}
                                                <span style={{ color }}>{rankTier ?? numericKey}</span>
                                            </div>
                                        </td>
                                        <td className="py-1.5 tabular-nums font-semibold text-amber-400">
                                            {tix as number}
                                        </td>
                                    </tr>
                                );
                            })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
