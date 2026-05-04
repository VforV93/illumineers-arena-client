'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import type { IRankingUpdateSnapshot, IRankingTierConfig } from '@/app/_constants/rankingTypes';
import { RankTier, TIER_COLORS, getTierLabel } from '@/app/_constants/rankingTypes';
import { computeProgress, computeTierBounds } from '@/app/_utils/rankingUtils';

/** Slower, smooth easing for ranked bar motion */
const BAR_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const BAR_DURATION_SINGLE = 1.9;
const BAR_DURATION_TIER_LEG = 1.75;

// ---------------------------------------------------------------------------
// Master Illumineer rank transition animation
// ---------------------------------------------------------------------------

function MasterRankDisplay({ before, after, disableAnimation }: { before: number; after: number; disableAnimation?: boolean }) {
    const improved = after < before;
    const worsened = after > before;
    const afterColor = improved ? "text-amber-300" : worsened ? "text-rose-400" : "text-muted-foreground";

    const count = useMotionValue(disableAnimation ? after : before);
    const displayValue = useTransform(count, (v) => `#${Math.round(v)}`);

    useEffect(() => {
        if (disableAnimation) { count.set(after); return; }
        const controls = animate(count, after, { duration: 1.4, ease: BAR_EASE, delay: 0.45 });
        return () => controls.stop();
    }, [before, after, count, disableAnimation]);

    const noAnim = { duration: 0 };
    return (
        <div className="flex items-center gap-2 text-sm font-semibold">
            <motion.span
                className="text-muted-foreground"
                initial={{ opacity: disableAnimation ? 0.4 : 1 }}
                animate={{ opacity: 0.4 }}
                transition={disableAnimation ? noAnim : { delay: 0.55, duration: 0.5 }}
            >
                #{before}
            </motion.span>
            <motion.span
                className="text-muted-foreground"
                initial={{ opacity: disableAnimation ? 1 : 0, scale: disableAnimation ? 1 : 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={disableAnimation ? noAnim : { delay: 0.3, type: "spring", stiffness: 260, damping: 22 }}
            >
                →
            </motion.span>
            <motion.span
                className={afterColor}
                initial={{ opacity: disableAnimation ? 1 : 0, y: 0, scale: 1 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={disableAnimation ? noAnim : {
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
    disableAnimation?: boolean;
}

function RankedProgressSummary({ snapshot, tierConfig, disableAnimation }: RankedProgressSummaryProps) {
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

    const mmrDelta = snapshot.mmrAfter.rating - snapshot.mmrBefore.rating;

    const progressStart = tierConfig
        ? computeProgress(pointsBefore, tierConfig.tierProgression)
        : 0;
    const progressEnd = tierConfig
        ? computeProgress(pointsAfter, tierConfig.tierProgression)
        : 0;

    const displayTier = tierAfter ?? tierBefore ?? { tier: RankTier.InkInitiate, subTier: null };

    const pointsMotionKey = `${pointsBefore}-${pointsAfter}`;

    const [promoPhase, setPromoPhase] = useState<1 | 2 | 3>(() => (disableAnimation || !tierChanged) ? 2 : 1);

    const scaleX = useMotionValue(disableAnimation ? progressEnd / 100 : progressStart / 100);

    const labelLeft = useTransform(scaleX, (x) => {
        const p = x * 100;
        return `${Math.max(15, Math.min(85, p))}%`;
    });

    useEffect(() => {
        if (!tierConfig || isMI) return;

        if (disableAnimation) {
            scaleX.set(progressEnd / 100);
            const phaseId = window.setTimeout(() => setPromoPhase(tierChanged ? 3 : 2), 0);
            return () => window.clearTimeout(phaseId);
        }

        scaleX.set(progressStart / 100);

        let active = true;
        let playback: ReturnType<typeof animate> | null = null;

        const stop = () => {
            playback?.stop();
            playback = null;
        };

        const animTo = (target: number, duration: number) =>
            new Promise<void>((resolve) => {
                stop();
                playback = animate(scaleX, target, {
                    duration,
                    ease: BAR_EASE,
                    onComplete: () => resolve(),
                });
            });

        // Deferred reset so setState isn't synchronous in this effect body (see DiceRollPopup).
        const bootTimer = window.setTimeout(() => {
            setPromoPhase(tierChanged ? 1 : 2);

            void (async () => {
                if (!tierChanged) {
                    await animTo(progressEnd / 100, BAR_DURATION_SINGLE);
                    return;
                }

                await animTo(wasPromotion ? 1 : 0, BAR_DURATION_TIER_LEG);
                if (!active) return;
                setPromoPhase(2);
                scaleX.set(0);
                await animTo(progressEnd / 100, BAR_DURATION_TIER_LEG);
                if (!active) return;
                setPromoPhase(3);
            })();
        }, 0);

        return () => {
            active = false;
            window.clearTimeout(bootTimer);
            stop();
        };
    }, [
        tierConfig,
        isMI,
        tierChanged,
        wasPromotion,
        pointsMotionKey,
        progressStart,
        progressEnd,
        scaleX,
        disableAnimation,
    ]);

    const visualTier = tierChanged && promoPhase === 1 && tierBefore != null ? tierBefore : displayTier;
    const barTierColor = TIER_COLORS[visualTier.tier];

    const boundsSourcePoints = tierChanged && promoPhase === 1 ? pointsBefore : pointsAfter;
    const { lowerBound, upperBound } = tierConfig
        ? computeTierBounds(boundsSourcePoints, tierConfig.tierProgression)
        : { lowerBound: 0, upperBound: null };

    const labelPoints = tierChanged && promoPhase === 1 ? pointsBefore : pointsAfter;

    const ghostWidthPercent = useMemo(() => {
        if (!tierChanged) return progressStart;
        if (promoPhase === 1) return progressStart;
        return 0;
    }, [tierChanged, promoPhase, progressStart]);

    return (
        <section className="mb-8">
            <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Ranked Result</h3>
                <hr className="border-border" />
            </div>

            {tierChanged && promoPhase >= 2 && (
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

            <div className="flex items-center gap-3">
                <TierBadge tier={visualTier.tier} subTier={visualTier.subTier} size="lg" />
                <div className="flex flex-col flex-1 gap-1">
                    <span className="text-sm font-semibold text-foreground">
                        {getTierLabel(visualTier.tier, visualTier.subTier)}
                    </span>

                    {!isMI && tierConfig && (
                        <div
                            className="group space-y-0.5 rounded-sm outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-ring/50"
                            tabIndex={0}
                        >
                            <div className="relative h-2 w-full rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="absolute top-0 left-0 h-full rounded-full opacity-30"
                                    style={{ width: `${ghostWidthPercent}%`, backgroundColor: barTierColor }}
                                />
                                <motion.div
                                    className="absolute top-0 left-0 h-full w-full rounded-full origin-left"
                                    style={{ scaleX, backgroundColor: barTierColor }}
                                />
                            </div>
                            <div className="relative h-4 mt-0.5">
                                <span className="absolute left-0 top-0 text-[10px] text-muted-foreground leading-none whitespace-nowrap">
                                    {lowerBound} pts
                                </span>
                                <motion.span
                                    className="absolute top-0 flex w-0 justify-center text-[11px] font-semibold text-foreground leading-none"
                                    style={{ left: labelLeft }}
                                >
                                    <motion.span
                                        key={`${promoPhase}-${labelPoints}`}
                                        aria-hidden
                                        className="inline-block -translate-x-1/2 whitespace-nowrap opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-active:opacity-100 group-focus-within:opacity-100"
                                        initial={{ scale: 0.88 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", stiffness: 220, damping: 26 }}
                                    >
                                        {labelPoints} pts
                                    </motion.span>
                                </motion.span>
                                <span className="sr-only">{`${labelPoints} rank points`}</span>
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
                                    disableAnimation={disableAnimation}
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
                    <motion.div
                        key={pointsMotionKey}
                        className={`text-xl font-bold tabular-nums ${
                            pointsDelta > 0
                                ? "text-emerald-400"
                                : pointsDelta < 0
                                  ? "text-rose-400"
                                  : "text-muted-foreground"
                        }`}
                        initial={disableAnimation
                            ? { opacity: 1, y: 0, scale: 1 }
                            : { opacity: 0, y: pointsDelta > 0 ? 12 : pointsDelta < 0 ? -12 : 6, scale: 0.88 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={disableAnimation ? { duration: 0 } : {
                            opacity: { duration: 0.38 },
                            y: { type: "spring", stiffness: 260, damping: 28 },
                            scale: pointsDelta !== 0
                                ? { duration: 0.85, times: [0, 0.38, 1], ease: ["easeOut", "easeInOut"] }
                                : { type: "spring", stiffness: 260, damping: 28 },
                        }}
                    >
                        {pointsDelta > 0 ? `+${pointsDelta}` : `${pointsDelta}`} pts
                    </motion.div>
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
