"use client";

import React from "react";
import TierBadge from "@/app/_components/_sharedcomponents/TierBadge/TierBadge";
import { RankTier, parseTierString } from "@/app/_constants/rankingTypes";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

// Tier order for promotion/demotion detection — derived from the enum so future
// tier additions propagate automatically.
const TIER_ORDER: string[] = Object.values(RankTier);

function tierRank(tierName: string | undefined): number {
    if (!tierName) return -1;
    const base = tierName.split(" - ")[0];
    return TIER_ORDER.indexOf(base ?? tierName);
}

interface RankChangeIndicatorProps {
    rankChange: IMyGameRecord["rankChange"];
}

export function RankChangeIndicator({ rankChange }: RankChangeIndicatorProps) {
    if (!rankChange) return null;

    const {
        tierBefore,
        tierAfter,
        pointsBefore,
        pointsAfter,
        isMasterIllumineer,
        masterRankBefore,
        masterRankAfter,
    } = rankChange;

    // Determine parsed tier for badge
    const parsedAfter = parseTierString(tierAfter) ?? parseTierString(tierBefore);
    if (!parsedAfter) return null;

    const badgeTier = parsedAfter.tier;
    const badgeSubTier = parsedAfter.subTier;

    // MasterIllumineer path
    if (isMasterIllumineer) {
        const rankChanged =
            masterRankBefore !== undefined &&
            masterRankAfter !== undefined &&
            masterRankBefore !== masterRankAfter;
        // Lower rank number = better (rank 1 is best)
        const rankImproved = rankChanged && masterRankAfter! < masterRankBefore!;

        return (
            <div className="flex items-center gap-1.5 shrink-0">
                <TierBadge tier={badgeTier} subTier={badgeSubTier} size="md" />
                <div className="flex flex-col leading-none">
                    <span className="text-[10px] text-muted-foreground">Master Illumineer</span>
                    {rankChanged ? (
                        <span className="text-xs font-semibold tabular-nums">
                            <span className="text-muted-foreground">#{masterRankBefore} → </span>
                            <span className={rankImproved ? "text-amber-400" : "text-rose-400"}>
                                #{masterRankAfter}
                            </span>
                        </span>
                    ) : masterRankAfter !== undefined ? (
                        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            #{masterRankAfter}
                        </span>
                    ) : null}
                </div>
            </div>
        );
    }

    // Non-MI path
    const beforeRank = tierRank(tierBefore);
    const afterRank = tierRank(tierAfter);

    const pointsColor =
        pointsAfter !== undefined && pointsBefore !== undefined
            ? pointsAfter > pointsBefore
                ? "text-emerald-400"
                : pointsAfter < pointsBefore
                    ? "text-rose-400"
                    : "text-muted-foreground"
            : "text-muted-foreground";

    return (
        <div className="flex items-center gap-1.5 shrink-0">
            <TierBadge tier={badgeTier} subTier={badgeSubTier} size="md" />
            {(pointsBefore !== undefined || pointsAfter !== undefined) && (
                <div className="flex flex-col leading-none">
                    <span className="text-[10px] text-muted-foreground">
                        {badgeTier}{badgeSubTier != null ? ` - ${badgeSubTier}` : ''}
                    </span>
                    <span className="text-xs tabular-nums">
                        <span className="text-muted-foreground">{pointsBefore ?? "?"} → </span>
                        <span className={`font-semibold ${pointsColor}`}>{pointsAfter ?? "?"}</span>
                    </span>
                </div>
            )}
        </div>
    );
}
