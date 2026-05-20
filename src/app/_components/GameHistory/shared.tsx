"use client";

import React from "react";
import { Bot } from "lucide-react";
import PlayerAvatar from "@/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats/InkColorIcons";
import type { IPlayerSnapshotClient } from "@/app/_hooks/data/gameHistory.types";
import { Role } from "@/app/_utils/roleUtils";

export const BADGE_BASE =
    "inline-flex items-center justify-center rounded-full w-12 py-0.5 text-xs font-semibold shrink-0";

export function isBot(matchmakingType?: string): boolean {
    return matchmakingType === "Bot";
}

export type GameResult = "win" | "loss" | "draw";

export function ResultBadge({ result }: { result: GameResult }) {
    if (result === "win") {
        return (
            <span
                className={`${BADGE_BASE} bg-green-500/20 text-green-600 dark:text-green-400 ring-1 ring-green-500/30`}
            >
                WIN
            </span>
        );
    }
    if (result === "loss") {
        return (
            <span
                className={`${BADGE_BASE} bg-red-500/20 text-red-600 dark:text-red-400 ring-1 ring-red-500/30`}
            >
                LOSS
            </span>
        );
    }
    return (
        <span className={`${BADGE_BASE} bg-muted text-muted-foreground ring-1 ring-border`}>
            DRAW
        </span>
    );
}

export function OtpBadge({ wasOtp }: { wasOtp: boolean }) {
    if (wasOtp) {
        return (
            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                OTP
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-orange-500/15 text-orange-600 dark:text-orange-400 shrink-0">
            OTD
        </span>
    );
}

/** Parses a Bo3 score string like "2-1" into a win/loss/draw result. */
export function scoreToResult(score: string): GameResult {
    const parts = score.split("-");
    const myWins = parseInt(parts[0] ?? "0", 10);
    const oppWins = parseInt(parts[1] ?? "0", 10);
    if (myWins > oppWins) return "win";
    if (oppWins > myWins) return "loss";
    return "draw";
}

interface ColorMatchupProps {
    myColors: string | undefined;
    oppColors: string | undefined;
}

/** Renders the ink color icons for both players separated by "vs". */
export function ColorMatchup({ myColors, oppColors }: ColorMatchupProps) {
    return (
        <div className="flex items-center gap-1 text-muted-foreground">
            {myColors ? (
                <InkColorIcons colors={myColors} size="md" />
            ) : (
                <span className="text-xs text-muted-foreground">?</span>
            )}
            <span className="text-xs text-muted-foreground">vs</span>
            {oppColors ? (
                <InkColorIcons colors={oppColors} size="md" />
            ) : (
                <span className="text-xs text-muted-foreground">?</span>
            )}
        </div>
    );
}

interface OpponentInfoProps {
    opponentSnapshot: IPlayerSnapshotClient;
    matchmakingType: string | undefined;
}

/** Renders the opponent avatar, username, and bot indicator. */
export function OpponentInfo({ opponentSnapshot, matchmakingType }: OpponentInfoProps) {
    const opponentIsBot = isBot(matchmakingType);
    const avatarRole =
        opponentIsBot || opponentSnapshot.role === Role.Bot ? Role.Bot : opponentSnapshot.role;
    return (
        <div className="flex items-center gap-1.5 min-w-0">
            <PlayerAvatar
                avatar={opponentSnapshot.avatar}
                displayName={opponentSnapshot.username}
                role={avatarRole}
                size={28}
                borderSize={2}
            />
            <span
                className="text-sm text-foreground truncate max-w-[100px]"
                title={opponentSnapshot.username}
            >
                {opponentSnapshot.username}
            </span>
            {opponentIsBot && (
                <Bot className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-label="Bot opponent" />
            )}
        </div>
    );
}
