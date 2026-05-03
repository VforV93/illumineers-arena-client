'use client';

import React, { useState } from 'react';
import type { ITierDefinition, IStreakBonus } from '@/app/_constants/rankingTypes';
import { TIER_COLORS, RankTier, subTierToRoman } from '@/app/_constants/rankingTypes';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { SetCodeMap } from '@/app/_constants/constants';

export interface RankingConfigSectionProps {
    tierProgression: ITierDefinition[];
    streakBonuses: IStreakBonus[];
    version: number;
    isActive: boolean;
    validFrom: string;
    validTo: string;
    setId: string;
    onReload: () => Promise<void>;
}

export function RankingConfigSection({ tierProgression, streakBonuses, version, isActive, validFrom, validTo, setId, onReload }: RankingConfigSectionProps) {
    const [isReloading, setIsReloading] = useState(false);
    const [reloadMessage, setReloadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const setLabel = (() => {
        if (!setId) return '—';
        const byKey = SetCodeMap[setId];
        if (byKey) return byKey.name;
        const numericPart = setId.replace(/^set/i, '');
        return Object.values(SetCodeMap).find((s) => s.number === numericPart)?.name ?? setId;
    })();

    const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    const seasonLabel = validFrom && validTo
        ? `${new Date(validFrom).toLocaleDateString('en-US', dateOptions)} → ${new Date(validTo).toLocaleDateString('en-US', dateOptions)}`
        : '—';

    const handleReload = async () => {
        setIsReloading(true);
        setReloadMessage(null);
        try {
            await onReload();
            setReloadMessage({ type: 'success', text: 'Config reloaded from DB.' });
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Reload failed.';
            setReloadMessage({ type: 'error', text: message });
        } finally {
            setIsReloading(false);
        }
    };

    return (
        <div className="space-y-4 pt-4 border-t border-white/10">
            <div>
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-white">Ranking Configuration</h3>
                    <span className="text-[11px] font-semibold text-white/50 border border-white/20 rounded px-1.5 py-0.5 tabular-nums">
                        v{version}
                    </span>
                    <span className={`text-[11px] font-semibold rounded px-1.5 py-0.5 ${isActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                        {isActive ? 'Active' : 'Inactive'}
                    </span>
                </div>
                <p className="text-xs text-white/50 mt-0.5">Loaded from DB at startup.</p>
            </div>

            {/* Season metadata */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/50">
                <span>
                    Set: <span className="text-white/80">{setLabel}</span>
                </span>
                <span>
                    Season: <span className="text-white/80">{seasonLabel}</span>
                </span>
            </div>

            {/* Tier progression table */}
            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 space-y-2 overflow-x-auto">
                <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                    Tier Progression
                </p>
                <table className="w-full text-xs text-white/80 border-collapse">
                    <thead>
                        <tr className="text-white/40 text-left">
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Tier</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Sub</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Threshold</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Win Pts</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">Loss Pts</th>
                            <th className="pb-1.5 pr-3 font-medium whitespace-nowrap">De-rank</th>
                            <th className="pb-1.5 font-medium whitespace-nowrap">Streak</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tierProgression.map((entry) => {
                            const roman = subTierToRoman(entry.subTier);
                            const color = TIER_COLORS[entry.tier as RankTier] ?? '#8B8B8B';
                            return (
                                <tr
                                    key={`${entry.tier}-${entry.subTier ?? 'null'}`}
                                    className="border-t border-white/5"
                                >
                                    <td className="py-1.5 pr-3">
                                        <div className="flex items-center gap-1.5">
                                            <TierBadge tier={entry.tier as RankTier} subTier={null} size="sm" />
                                            <span style={{ color }}>{entry.tier}</span>
                                        </div>
                                    </td>
                                    <td className="py-1.5 pr-3 tabular-nums text-white/60">
                                        {roman || '—'}
                                    </td>
                                    <td className="py-1.5 pr-3 tabular-nums">{entry.pointsThreshold}</td>
                                    <td className="py-1.5 pr-3 tabular-nums text-emerald-400 font-semibold">
                                        +{entry.winPoints}
                                    </td>
                                    <td className="py-1.5 pr-3 tabular-nums text-rose-400 font-semibold">
                                        {entry.lossPoints === 0 ? '±0' : entry.lossPoints}
                                    </td>
                                    <td className="py-1.5 pr-3">
                                        {entry.canDeRank ? (
                                            <span className="text-emerald-400">&#x2713;</span>
                                        ) : (
                                            <span className="text-rose-400">&#x2717;</span>
                                        )}
                                    </td>
                                    <td className="py-1.5">
                                        {entry.hasStreakBonus ? (
                                            <span title="Streak bonus enabled">&#x1F525;</span>
                                        ) : (
                                            <span className="text-white/30">—</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Streak bonus table */}
            <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 px-4 py-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
                    Win Streak Bonuses
                </p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                    {streakBonuses.map(({ consecutiveWins, bonusPoints }) => (
                        <div key={consecutiveWins} className="flex items-center gap-1.5 text-xs">
                            <span className="text-orange-300 font-semibold w-20 shrink-0">
                                {consecutiveWins} wins in a row
                            </span>
                            <span className="text-white/40">&#x2192;</span>
                            <span className="text-emerald-400 font-semibold">+{bonusPoints} pts</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Reload action */}
            <div className="flex flex-wrap items-center gap-3">
                <AppButton
                    onClick={handleReload}
                    disabled={isReloading}
                    className="min-w-[160px]"
                >
                    {isReloading ? 'Reloading…' : 'Reload config from DB'}
                </AppButton>
                {reloadMessage && (
                    <span
                        className={`text-xs ${reloadMessage.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}
                    >
                        {reloadMessage.text}
                    </span>
                )}
            </div>
        </div>
    );
}
