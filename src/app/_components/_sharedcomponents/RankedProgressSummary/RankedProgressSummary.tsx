'use client';

import React from 'react';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import type { IRankingUpdateSnapshot, IRankingTierConfig, ITierDefinition } from '@/app/_constants/rankingTypes';
import { RankTier, TIER_COLORS, getTierLabel } from '@/app/_constants/rankingTypes';

// ---------------------------------------------------------------------------
// Master Illumineer rank transition animation
// ---------------------------------------------------------------------------

function MasterRankDisplay({ before, after }: { before: number; after: number }) {
    const improved = after < before;
    const worsened = after > before;
    const afterColor = improved ? "text-amber-300" : worsened ? "text-rose-400" : "text-muted-foreground";

    const count = useMotionValue(before);
    const displayValue = useTransform(count, (v) => `#${Math.round(v)}`);

    useEffect(() => {
        const controls = animate(count, after, {
            duration: 1.4,
            ease: BAR_EASE,
            delay: 0.45,
        });
        return () => controls.stop();
    }, [before, after, count]);

    return (
        <div className="flex items-center gap-2 text-sm font-semibold">
            <motion.span
                className="text-muted-foreground"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0.4 }}
                transition={{ delay: 0.55, duration: 0.5 }}
            >
                #{before}
            </motion.span>

            <motion.span
                className="text-muted-foreground"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 22 }}
            >
                →
            </motion.span>

            <motion.span
                className={afterColor}
                initial={{ opacity: 0, y: improved ? 14 : worsened ? -14 : 0, scale: 0.75 }}
                animate={{ opacity: 1, y: 0, scale: [0.75, 1.15, 1] }}
                transition={{
                    delay: 0.45,
                    opacity: { duration: 0.3 },
                    y: { type: "spring", stiffness: 300, damping: 22, delay: 0.45 },
                    scale: { duration: 0.8, times: [0, 0.42, 1], ease: ["easeOut", "easeInOut"], delay: 0.45 },
                }}
            >
                {displayValue}
            </motion.span>
        </div>
    );
}

interface RankedProgressSummaryProps {
    snapshot: IRankingUpdateSnapshot;
    tierConfig: IRankingTierConfig | null;
    isWin: boolean;
}

function computeProgress(currentPoints: number, tierProgression: ITierDefinition[]): number {
    let nextThreshold: number | null = null;
    for (const t of tierProgression) {
        if (t.pointsThreshold > currentPoints) {
            nextThreshold = t.pointsThreshold;
            break;
        }
    }
    if (nextThreshold === null) return 100;
    let currentThreshold = 0;
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (tierProgression[i].pointsThreshold <= currentPoints) {
            currentThreshold = tierProgression[i].pointsThreshold;
            break;
        }
    }
    const span = nextThreshold - currentThreshold;
    if (span <= 0) return 100;
    return Math.min(100, ((currentPoints - currentThreshold) / span) * 100);
}

function computeTierBounds(
    currentPoints: number,
    tierProgression: ITierDefinition[]
): { lowerBound: number; upperBound: number | null } {
    let upperBound: number | null = null;
    for (const t of tierProgression) {
        if (t.pointsThreshold > currentPoints) {
            upperBound = t.pointsThreshold;
            break;
        }
    }
    let lowerBound = 0;
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (tierProgression[i].pointsThreshold <= currentPoints) {
            lowerBound = tierProgression[i].pointsThreshold;
            break;
        }
    }
    return { lowerBound, upperBound };
}

function RankedProgressSummary({ snapshot, tierConfig }: RankedProgressSummaryProps) {
    const isMI = snapshot.isMasterIllumineer === true;
    const pointsBefore = snapshot.pointsBefore ?? 0;
    const pointsAfter = snapshot.pointsAfter ?? 0;
    const pointsDelta = pointsAfter - pointsBefore;
    const tierBefore = snapshot.tierBefore;
    const tierAfter = snapshot.tierAfter;

    const tierChanged =
        tierBefore != null &&
        tierAfter != null &&
        (tierBefore.tier !== tierAfter.tier || tierBefore.subTier !== tierAfter.subTier);

    const wasPromotion =
        tierChanged &&
        tierBefore != null &&
        tierAfter != null &&
        (tierAfter.tier !== tierBefore.tier
            ? Object.values(RankTier).indexOf(tierAfter.tier) >
              Object.values(RankTier).indexOf(tierBefore.tier)
            : (tierAfter.subTier ?? 0) > (tierBefore.subTier ?? 0));

    const wasDemotion = tierChanged && !wasPromotion;

    const mmrDelta = snapshot.mmrAfter.rating - snapshot.mmrBefore.rating;

    const progressBefore = tierConfig
        ? computeProgress(pointsBefore, tierConfig.tierProgression)
        : 0;
    const progressAfter = tierConfig
        ? computeProgress(pointsAfter, tierConfig.tierProgression)
        : 0;

    const { lowerBound, upperBound } = tierConfig
        ? computeTierBounds(pointsAfter, tierConfig.tierProgression)
        : { lowerBound: 0, upperBound: null };

    const displayTier = tierAfter ?? tierBefore ?? { tier: RankTier.InkInitiate, subTier: null };
    const tierColor = TIER_COLORS[displayTier.tier];

    return (
        <section className="mb-8">
            <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Ranked Result</h3>
                <hr className="border-border" />
            </div>

            {tierChanged && (
                <div
                    className={`flex items-center gap-2 rounded-md px-3 py-2 mb-3 text-sm font-semibold ${
                        wasPromotion
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                    }`}
                >
                    <span>{wasPromotion ? "🎉" : "↓"}</span>
                    <span>
                        {wasPromotion ? "Promoted to " : "Dropped to "}
                        {getTierLabel(displayTier.tier, displayTier.subTier)}
                    </span>
                </div>
            )}

            {/* Suppress unused variable warning for wasDemotion — it mirrors wasPromotion
                and is kept for symmetry with the spec but the UI uses tierChanged + !wasPromotion */}
            {wasDemotion && null}

            <div className="flex items-center gap-3">
                <TierBadge tier={displayTier.tier} subTier={displayTier.subTier} size="lg" />
                <div className="flex flex-col flex-1 gap-1">
                    <span className="text-sm font-semibold text-foreground">
                        {getTierLabel(displayTier.tier, displayTier.subTier)}
                    </span>

                    {!isMI && tierConfig && (
                        <div className="space-y-0.5">
                            <div className="relative h-2 w-full rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="absolute top-0 left-0 h-full rounded-full opacity-30"
                                    style={{ width: `${progressBefore}%`, backgroundColor: tierColor }}
                                />
                                <div
                                    className="absolute top-0 left-0 h-full rounded-full transition-all duration-700"
                                    style={{ width: `${progressAfter}%`, backgroundColor: tierColor }}
                                />
                            </div>
                            <div className="relative h-4 mt-0.5">
                                {/* Left: tier lower bound */}
                                <span className="absolute left-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {lowerBound} pts
                                </span>
                                {/* Floating: current (after) points at bar position */}
                                <span
                                    className="absolute top-0 text-[11px] font-semibold text-foreground leading-none whitespace-nowrap"
                                    style={{
                                        left: `clamp(15%, ${progressAfter}%, 85%)`,
                                        transform: "translateX(-50%)",
                                    }}
                                >
                                    {pointsAfter} pts
                                </span>
                                {/* Right: tier upper bound */}
                                <span className="absolute right-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {upperBound !== null ? `${upperBound} pts` : "Master Illumineer"}
                                </span>
                            </div>
                        </div>
                    )}

                    {isMI && (
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            {snapshot.masterRankBefore != null && snapshot.masterRankAfter != null ? (
                                <MasterRankDisplay
                                    before={snapshot.masterRankBefore}
                                    after={snapshot.masterRankAfter}
                                />
                            ) : (
                                <span className={mmrDelta >= 0 ? "text-emerald-400" : "text-rose-400"}>
                                    {mmrDelta >= 0 ? "▲ Moved Up" : "▼ Moved Down"} in rankings
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {!isMI && (
                    <div
                        className={`text-xl font-bold tabular-nums ${
                            pointsDelta > 0
                                ? "text-emerald-400"
                                : pointsDelta < 0
                                  ? "text-rose-400"
                                  : "text-muted-foreground"
                        }`}
                    >
                        {pointsDelta > 0 ? `+${pointsDelta}` : `${pointsDelta}`} pts
                    </div>
                )}
            </div>

            {!isMI && (snapshot.streakAfter ?? 0) > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] mt-2">
                    <span>🔥</span>
                    <span className="font-semibold text-orange-300">
                        {snapshot.streakAfter} Win Streak
                    </span>
                </div>
            )}
        </section>
    );
}

export default RankedProgressSummary;
