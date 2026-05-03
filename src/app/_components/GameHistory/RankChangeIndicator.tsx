"use client";

import React from "react";
import TierBadge from "@/app/_components/_sharedcomponents/TierBadge/TierBadge";
import { RankTier } from "@/app/_constants/rankingTypes";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

// Tier order for promotion/demotion detection
const TIER_ORDER: string[] = [
    "Ink Initiate",
    "Glimmer Caller",
    "Lore Seeker",
    "Illuminary Adept",
    "Master Illumineer",
];

/** Maps both canonical RankTier values and legacy no-space key names to the correct RankTier */
const TIER_STRING_MAP: Record<string, RankTier> = {
    // Canonical values (from Lobby.ts / production data)
    "Ink Initiate": RankTier.InkInitiate,
    "Glimmer Caller": RankTier.GlimmerCaller,
    "Lore Seeker": RankTier.LoreSeeker,
    "Illuminary Adept": RankTier.IlluminaryAdept,
    "Master Illumineer": RankTier.MasterIllumineer,
    // Legacy no-space names (old seed data)
    "InkInitiate": RankTier.InkInitiate,
    "GlimmerCaller": RankTier.GlimmerCaller,
    "LoreSeeker": RankTier.LoreSeeker,
    "IlluminaryAdept": RankTier.IlluminaryAdept,
};

/**
 * Parses a stored tier string like "Glimmer Caller - 2" into { tier, subTier }.
 * Returns null for undefined input or unrecognized tier names.
 */
function parseTierString(s: string | undefined): { tier: RankTier; subTier: number | null } | null {
    if (!s) return null;
    const dashIdx = s.lastIndexOf(" - ");
    const baseName = dashIdx === -1 ? s : s.slice(0, dashIdx);
    const tier = TIER_STRING_MAP[baseName];
    if (!tier) return null;
    const subTier = dashIdx === -1 ? null : parseInt(s.slice(dashIdx + 3), 10);
    return { tier, subTier: isNaN(subTier as number) ? null : (subTier as number) };
}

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
        const rankSame =
            masterRankBefore !== undefined &&
            masterRankAfter !== undefined &&
            masterRankBefore === masterRankAfter;
        // Lower rank number = better (rank 1 is best)
        const rankImproved = rankChanged && masterRankAfter! < masterRankBefore!;

        return (
            <div className="flex items-center gap-1.5 shrink-0">
                <TierBadge tier={badgeTier} subTier={badgeSubTier} size="md" />
                <div className="flex flex-col leading-none">
                    <span className="text-[10px] text-muted-foreground">Master Illumineer</span>
                    {rankChanged && (
                        <span className="text-xs font-semibold tabular-nums">
                            <span className="text-muted-foreground">#{masterRankBefore} → </span>
                            <span className={rankImproved ? "text-amber-400" : "text-rose-400"}>
                                #{masterRankAfter}
                            </span>
                        </span>
                    )}
                    {rankSame && masterRankAfter !== undefined && (
                        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            #{masterRankAfter}
                        </span>
                    )}
                    {masterRankBefore === undefined && masterRankAfter !== undefined && (
                        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            #{masterRankAfter}
                        </span>
                    )}
                </div>
            </div>
        );
    }

    // Non-MI path
    const beforeRank = tierRank(tierBefore);
    const afterRank = tierRank(tierAfter);
    const isPromotion = afterRank > beforeRank && beforeRank >= 0;
    const isDemotion = afterRank < beforeRank && afterRank >= 0;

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
