'use client';

import React from 'react';
import type { IWeeklyRewardConfig } from '@/app/_constants/rankingTypes';
import { NUMERIC_TIER_TO_RANK_TIER, TIER_COLORS, subTierToRoman } from '@/app/_constants/rankingTypes';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';

export interface WeeklyRewardConfigSectionProps {
    config: IWeeklyRewardConfig;
}

export function WeeklyRewardConfigSection({ config }: WeeklyRewardConfigSectionProps) {
    return (
        <div className="space-y-4 pt-4 border-t border-white/10">
            {/* Header — no version/active badges; those live on RankingConfigSection */}
            <div>
                <h3 className="text-base font-semibold text-white">Weekly Reward Configuration</h3>
                <p className="text-xs text-white/50 mt-0.5">Loaded from DB at startup.</p>
            </div>

            {/* Status row */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/50">
                <span>
                    Status:{' '}
                    <span className={config.enabled ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                        {config.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                </span>
                <span>
                    Eligible types:{' '}
                    <span className="text-white/80">{config.eligibleMatchmakingTypes.join(', ') || '—'}</span>
                </span>
            </div>

            {/* Games thresholds */}
            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                    Games Thresholds
                </p>
                <table className="w-full text-xs text-white/80 border-collapse">
                    <thead>
                        <tr className="text-white/40 text-left">
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Min Games</th>
                            <th className="pb-1.5 font-medium whitespace-nowrap">Multiplier</th>
                        </tr>
                    </thead>
                    <tbody>
                        {config.gamesThresholds.map((t) => (
                            <tr key={t.minGames} className="border-t border-white/5">
                                <td className="py-1.5 pr-3 tabular-nums">{t.minGames}</td>
                                <td className="py-1.5 tabular-nums font-semibold">
                                    {t.multiplier === 0
                                        ? <span className="text-rose-400">×0 (no reward)</span>
                                        : <span className="text-emerald-400">×{t.multiplier}</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Tix by tier & sub-tier */}
            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 space-y-2 overflow-x-auto">
                <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                    Tix by Tier &amp; Sub-tier
                </p>
                <table className="w-full text-xs text-white/80 border-collapse">
                    <thead>
                        <tr className="text-white/40 text-left">
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Tier</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Sub</th>
                            <th className="pb-1.5 font-medium whitespace-nowrap">Base Tix</th>
                        </tr>
                    </thead>
                    <tbody>
                        {config.tixByTierAndSubTier.map((entry) => {
                            const rankTier = NUMERIC_TIER_TO_RANK_TIER[entry.tier];
                            const color = rankTier ? TIER_COLORS[rankTier] : '#8B8B8B';
                            const roman = subTierToRoman(entry.subTier);
                            return (
                                <tr
                                    key={`${entry.tier}-${entry.subTier ?? 'null'}`}
                                    className="border-t border-white/5"
                                >
                                    <td className="py-1.5 pr-3">
                                        <div className="flex items-center gap-1.5">
                                            {rankTier && <TierBadge tier={rankTier} subTier={null} size="sm" />}
                                            <span style={{ color }}>{rankTier ?? entry.tier}</span>
                                        </div>
                                    </td>
                                    <td className="py-1.5 pr-3 tabular-nums text-white/60">
                                        {roman || '—'}
                                    </td>
                                    <td className="py-1.5 tabular-nums font-semibold text-amber-400">
                                        {entry.tix}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* MI top % rewards — only if configured */}
            {config.miTopRewards && config.miTopRewards.length > 0 && (
                <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-4 py-3 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                        Master Illumineer Top-% Rewards
                    </p>
                    <table className="w-full text-xs text-white/80 border-collapse">
                        <thead>
                            <tr className="text-white/40 text-left">
                                <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Top %</th>
                                <th className="pb-1.5 font-medium whitespace-nowrap">Base Tix</th>
                            </tr>
                        </thead>
                        <tbody>
                            {config.miTopRewards.map((r) => (
                                <tr key={r.topPercent} className="border-t border-white/5">
                                    <td className="py-1.5 pr-3 tabular-nums text-blue-300 font-semibold">
                                        Top {r.topPercent}%
                                    </td>
                                    <td className="py-1.5 tabular-nums font-semibold text-amber-400">
                                        {r.tix}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mode multipliers — only if configured */}
            {config.modeMultipliers && Object.keys(config.modeMultipliers).length > 0 && (
                <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                        Mode Multipliers
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                        {Object.entries(config.modeMultipliers).map(([mode, mult]) => (
                            <div key={mode} className="flex items-center gap-1.5 text-xs">
                                <span className="text-white/70 font-semibold w-28 shrink-0 capitalize">
                                    {mode}
                                </span>
                                <span className="text-white/40">&#x2192;</span>
                                <span className="text-emerald-400 font-semibold">×{mult}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
