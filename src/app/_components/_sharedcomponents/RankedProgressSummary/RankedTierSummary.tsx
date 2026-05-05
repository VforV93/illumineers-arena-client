'use client';

import React, { useMemo, useState } from 'react';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import {
    RankTier,
    getTierLabel,
    TIER_COLORS,
    subTierToRoman,
    type ITierDefinition,
    type IRankingTierConfig,
} from '@/app/_constants/rankingTypes';
import { computeProgress, computeTierBounds } from '@/app/_utils/rankingUtils';

interface TierSubRow {
    subTier: number | null;
    from: number;
    to: number | null;
    winPoints: number;
    lossPoints: number;
    canDeRank: boolean;
}

interface TierGroup {
    tier: RankTier;
    rows: TierSubRow[];
    winPoints: number;
    lossPoints: number;
}

/** Groups tier progression by tier, preserving order */
function buildTierGroups(tierProgression: ITierDefinition[]): TierGroup[] {
    const map = new Map<RankTier, TierSubRow[]>();
    tierProgression.forEach((entry, i) => {
        const next = tierProgression[i + 1];
        const row: TierSubRow = {
            subTier: entry.subTier,
            from: entry.pointsThreshold,
            to: next ? next.pointsThreshold - 1 : null,
            winPoints: entry.winPoints,
            lossPoints: entry.lossPoints,
            canDeRank: entry.canDeRank,
        };
        if (!map.has(entry.tier)) map.set(entry.tier, []);
        map.get(entry.tier)!.push(row);
    });
    return Array.from(map.entries()).map(([tier, rows]) => ({
        tier,
        rows,
        winPoints: rows[0].winPoints,
        lossPoints: rows[0].lossPoints,
    }));
}

const EXPLAINER_BTN_CLASS =
    'w-[16px] h-[16px] min-w-[16px] p-0 text-[10px] font-bold rounded bg-white/10 text-primary cursor-pointer hover:bg-white/15 leading-none inline-flex items-center justify-center';

interface RankTiersDialogHighlight {
    tier: RankTier;
    subTier: number | null;
}

interface RankTiersDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tierConfig: IRankingTierConfig;
    /** When set, highlights the player's tier / sub-tier row (home summary). */
    highlight?: RankTiersDialogHighlight | null;
}

function RankTiersDialog({ open, onOpenChange, tierConfig, highlight }: RankTiersDialogProps) {
    const tierGroups = useMemo(
        () => buildTierGroups(tierConfig.tierProgression),
        [tierConfig],
    );

    const renderInterTierBoundary = (groupIndex: number) => {
        const nextGroup = tierGroups[groupIndex + 1];
        if (!nextGroup) return null;
        const boundaryProtected = !nextGroup.rows[0].canDeRank;
        return (
            <div className="flex items-center gap-2 px-2">
                <div className="flex-1 h-px bg-white/10" />
                <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        boundaryProtected ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                    }`}
                >
                    {boundaryProtected
                        ? `Reaching ${nextGroup.tier} protects you from dropping back`
                        : `Reaching ${nextGroup.tier} does not protect you — you can still drop back`}
                </span>
                <div className="flex-1 h-px bg-white/10" />
            </div>
        );
    };

    const renderTierGroupCard = (groupIndex: number) => {
        const { tier: groupTier, rows, winPoints, lossPoints } = tierGroups[groupIndex];
        const tierColor = TIER_COLORS[groupTier];
        const isTierActive = highlight != null && groupTier === highlight.tier;
        const groupHasStreakBonus = tierConfig.tierProgression.some(
            (t) => t.tier === groupTier && t.hasStreakBonus,
        );
        return (
            <div
                key={groupTier}
                className="rounded-md px-3 py-2.5 space-y-2"
                style={{
                    backgroundColor: isTierActive ? `${tierColor}15` : 'rgba(255,255,255,0.05)',
                    border: isTierActive ? '1px solid rgba(255,255,255,0.4)' : '1px solid transparent',
                }}
            >
                <div className="flex items-center gap-3">
                    <TierBadge tier={groupTier} subTier={null} size="md" />
                    <span className="text-base font-bold" style={{ color: tierColor }}>
                        {groupTier}
                    </span>
                    {groupHasStreakBonus && (
                        <span
                            title="Win streak enabled"
                            className="text-sm cursor-default select-none"
                            aria-label="Win streak enabled"
                        >
                            🔥
                        </span>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                        <span className="text-xs font-semibold text-emerald-400">+{winPoints} Win</span>
                        <span className="text-xs font-semibold text-rose-400">
                            {lossPoints === 0 ? '±0' : lossPoints} Loss
                        </span>
                        {isTierActive && (
                            <span className="text-[10px] font-semibold text-white/60 uppercase tracking-wide border border-white/20 rounded px-1">
                                Current
                            </span>
                        )}
                    </div>
                </div>
                <div className="space-y-1">
                    {rows.map((row) => {
                        const roman = subTierToRoman(row.subTier);
                        const range = row.to !== null ? `${row.from} – ${row.to} pts` : `${row.from}+ pts`;
                        const isActiveRow = isTierActive && highlight != null && row.subTier === highlight.subTier;
                        return (
                            <div
                                key={roman != null ? `${groupTier}-r${roman}` : `${groupTier}-s${row.subTier}`}
                                className="flex items-center gap-2 rounded px-1.5 py-1"
                                style={isActiveRow ? { backgroundColor: `${tierColor}25` } : undefined}
                            >
                                {roman && (
                                    <span
                                        className="text-xs font-semibold w-14 shrink-0"
                                        style={{
                                            color: isActiveRow ? tierColor : 'var(--muted-foreground)',
                                        }}
                                    >
                                        Rank {roman}
                                    </span>
                                )}
                                <span className="text-xs text-muted-foreground tabular-nums">{range}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <AppDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Rank Tiers"
            description="Points required to reach each rank tier."
            className="min-w-md"
        >
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                <div className="flex items-start gap-2 rounded-md bg-white/5 px-3 py-2 text-xs text-muted-foreground">
                    <span className="mt-0.5 text-amber-400 shrink-0">★</span>
                    <span>
                        Within the same tier you can always lose sub-ranks — defeats cost you points and can drop you
                        from Rank IV back to Rank I.
                    </span>
                </div>

                {tierGroups.map((_, groupIndex) => (
                    <React.Fragment key={tierGroups[groupIndex].tier}>
                        {renderTierGroupCard(groupIndex)}
                        {renderInterTierBoundary(groupIndex)}
                    </React.Fragment>
                ))}

                <div className="rounded-md border border-orange-500/25 bg-orange-500/8 px-3 py-2.5 space-y-1.5">
                    <div className="flex items-center gap-2">
                        <span>🔥</span>
                        <span className="text-sm font-semibold text-foreground">Win Streak Bonuses</span>
                        <span className="text-[10px] text-muted-foreground ml-1">(resets on loss)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {tierConfig.streakBonuses.map(({ consecutiveWins, bonusPoints }) => (
                            <div key={consecutiveWins} className="flex items-center gap-1.5 text-xs">
                                <span className="text-orange-300 font-semibold w-16 shrink-0">
                                    {consecutiveWins} wins in a row
                                </span>
                                <span className="text-muted-foreground">→</span>
                                <span className="text-emerald-400 font-semibold">+{bonusPoints} bonus pts</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppDialog>
    );
}

export interface RankTiersExplainerButtonProps {
    tierConfig: IRankingTierConfig | null;
    className?: string;
}

/** Opens the full rank tier breakdown dialog (shared affordance for home + post-game). */
export function RankTiersExplainerButton({ tierConfig, className }: RankTiersExplainerButtonProps) {
    const [open, setOpen] = useState(false);
    if (!tierConfig) return null;
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className={`${EXPLAINER_BTN_CLASS}${className ? ` ${className}` : ''}`}
                aria-label="View all rank tiers and point ranges"
            >
                ?
            </button>
            <RankTiersDialog open={open} onOpenChange={setOpen} tierConfig={tierConfig} />
        </>
    );
}

export interface RankedTierSummaryProps {
    tier: RankTier;
    subTier: number | null;
    points: number;
    winStreak?: number;
    isMasterIllumineer?: boolean;
    masterRank?: number;
    masterTotal?: number;
    tierConfig: IRankingTierConfig | null;
    wins?: number;
    losses?: number;
    draws?: number;
}

/**
 * Static ranked tier summary: badge, progress within tier, streak hint, W/L/D, and rank tier explainer.
 */
export function RankedTierSummary({
    tier,
    subTier,
    points,
    winStreak,
    isMasterIllumineer,
    masterRank,
    masterTotal,
    tierConfig,
    wins,
    losses,
    draws,
}: RankedTierSummaryProps) {
    const [rankInfoOpen, setRankInfoOpen] = useState(false);

    if (!tierConfig) return null;

    const color = TIER_COLORS[tier] ?? '#8B8B8B';
    const label = getTierLabel(tier, subTier);

    const { lowerBound: currentThreshold, upperBound: nextThreshold } = computeTierBounds(
        points,
        tierConfig.tierProgression,
    );
    const progress = computeProgress(points, tierConfig.tierProgression);

    const hasStreakBonus = tierConfig.tierProgression.some((t) => t.tier === tier && t.hasStreakBonus);
    const effectiveStreak = winStreak ?? 0;

    let nextWinBonus = 0;
    for (const entry of tierConfig.streakBonuses) {
        if (effectiveStreak + 1 >= entry.consecutiveWins) {
            nextWinBonus = entry.bonusPoints;
        }
    }

    const minStreakBonus =
        tierConfig.streakBonuses.length > 0 ? tierConfig.streakBonuses[0].bonusPoints : 3;

    return (
        <>
            <div className="flex items-center gap-3">
                <TierBadge
                    tier={tier}
                    subTier={subTier}
                    size="lg"
                    rank={isMasterIllumineer ? masterRank : undefined}
                />
                <div className="flex flex-col flex-1 gap-1">
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">{label}</span>
                        <button
                            type="button"
                            onClick={() => setRankInfoOpen(true)}
                            className={EXPLAINER_BTN_CLASS}
                            aria-label="View all rank tiers and point ranges"
                        >
                            ?
                        </button>
                        {isMasterIllumineer && masterRank != null && (
                            <span className="ml-auto text-xs text-muted-foreground">
                                Rank <span className="font-semibold text-amber-300">#{masterRank}</span>
                                {masterTotal != null && <span> of {masterTotal}</span>}
                            </span>
                        )}
                    </div>
                    {isMasterIllumineer ? (
                        <div className="text-[10px] text-muted-foreground">
                            Ranked by MMR among all Master Illumineers
                        </div>
                    ) : (
                        <div
                            className="group space-y-0.5 rounded-sm outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-ring/50"
                            tabIndex={0}
                        >
                            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${progress}%`, backgroundColor: color }}
                                />
                            </div>
                            <div className="relative h-4 mt-0.5">
                                <span className="absolute left-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {currentThreshold} pts
                                </span>
                                <span
                                    aria-hidden
                                    className="absolute top-0 text-[11px] font-semibold text-foreground leading-none whitespace-nowrap opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-active:opacity-100 group-focus-within:opacity-100"
                                    style={{
                                        left: `clamp(15%, ${progress}%, 85%)`,
                                        transform: 'translateX(-50%)',
                                    }}
                                >
                                    {points} pts
                                </span>
                                <span className="sr-only">{`${points} rank points`}</span>
                                <span className="absolute right-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {nextThreshold !== null ? `${nextThreshold} pts` : 'Master Illumineer'}
                                </span>
                            </div>
                        </div>
                    )}

                    {hasStreakBonus && !isMasterIllumineer && (
                        <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                            {effectiveStreak >= 1 ? (
                                <>
                                    <span title="Win streak">🔥</span>
                                    <span className="font-semibold text-orange-300">
                                        {effectiveStreak} Win Streak
                                    </span>
                                    <span className="text-muted-foreground">—</span>
                                    <span className="text-muted-foreground">
                                        next win:{' '}
                                        <span className="font-semibold text-emerald-400">
                                            +{nextWinBonus} bonus pts
                                        </span>
                                    </span>
                                </>
                            ) : (
                                <span className="text-muted-foreground">
                                    Win 2 in a row for{' '}
                                    <span className="font-semibold text-emerald-400">+{minStreakBonus} bonus pts</span>
                                </span>
                            )}
                        </div>
                    )}

                    {(() => {
                        const w = wins ?? 0;
                        const l = losses ?? 0;
                        const d = draws ?? 0;
                        const total = w + l + d;
                        if (total === 0) return null;
                        const winRate = Math.round((w / total) * 100);
                        return (
                            <div className="flex items-center gap-1.5 text-[11px] mt-0.5 text-muted-foreground">
                                <span className="font-semibold text-emerald-400">{w}W</span>
                                <span>/</span>
                                <span className="font-semibold text-rose-400">{l}L</span>
                                {d > 0 && (
                                    <>
                                        <span>/</span>
                                        <span className="font-semibold text-amber-300">{d}D</span>
                                    </>
                                )}
                                <span>—</span>
                                <span>
                                    Win rate:{' '}
                                    <span className="font-semibold text-foreground">{winRate}%</span>
                                </span>
                            </div>
                        );
                    })()}
                </div>
            </div>

            <RankTiersDialog
                open={rankInfoOpen}
                onOpenChange={setRankInfoOpen}
                tierConfig={tierConfig}
                highlight={{ tier, subTier }}
            />
        </>
    );
}
