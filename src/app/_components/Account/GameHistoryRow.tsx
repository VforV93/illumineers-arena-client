"use client";

import React from "react";
import { Clipboard, List, FileText, Bot } from "lucide-react";
import NextLink from "@/app/_components/shared/NextLink/NextLink";
import PlayerAvatar from "@/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats/InkColorIcons";
import { formatTimeAgo } from "./accountUtils";
import { ResultBadge, isBot } from "./shared";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";
import type { Role } from "@/app/_utils/roleUtils";

interface GameHistoryRowProps {
    game: IMyGameRecord;
    onViewLog: (gameId: string) => void;
}

function OtpBadge({ wasOtp }: { wasOtp: boolean }) {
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

function Dot() {
    return <span className="text-muted-foreground/50 text-xs select-none">&middot;</span>;
}

export const GameHistoryRow: React.FC<GameHistoryRowProps> = ({ game, onViewLog }) => {
    const myColors = game.myDeckColors ? game.myDeckColors.join("/") : null;
    const oppColors = game.opponentDeckColors ? game.opponentDeckColors.join("/") : null;
    const opponentIsBot = isBot(game.matchmakingType);

    const handleCopyId = () => {
        navigator.clipboard.writeText(game.gameId).catch(() => {});
    };

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors border-b border-border/50 last:border-b-0">
            <ResultBadge result={game.result} />

            <div className="flex items-center gap-1 text-muted-foreground">
                {myColors ? (
                    <InkColorIcons colors={myColors} size="sm" />
                ) : (
                    <span className="text-xs text-muted-foreground">?</span>
                )}
                <span className="text-xs text-muted-foreground">vs</span>
                {oppColors ? (
                    <InkColorIcons colors={oppColors} size="sm" />
                ) : (
                    <span className="text-xs text-muted-foreground">?</span>
                )}
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
                <PlayerAvatar
                    avatar={game.opponentSnapshot.avatar}
                    role={game.opponentSnapshot.role as Role}
                    size={28}
                    borderSize={2}
                />
                <span
                    className="text-sm text-foreground truncate max-w-[100px]"
                    title={game.opponentSnapshot.username}
                >
                    {game.opponentSnapshot.username}
                </span>
                {opponentIsBot && (
                    <Bot className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-label="Bot opponent" />
                )}
            </div>

            <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 text-sm">
                    <span className="font-bold text-foreground">{game.myLore}</span>
                    <span className="text-muted-foreground">–</span>
                    <span className="text-muted-foreground">{game.opponentLore}</span>
                </div>
                {game.turnNumber != null && (
                    <>
                        <Dot />
                        <span className="text-xs text-muted-foreground">{game.turnNumber}T</span>
                    </>
                )}
                <Dot />
                <OtpBadge wasOtp={game.wasOtp} />
            </div>

            <span className="text-xs text-muted-foreground ml-auto">
                {formatTimeAgo(game.endedAt)}
            </span>

            <div className="flex items-center gap-1">
                <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy Game ID"
                    className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Copy Game ID"
                >
                    <Clipboard className="w-3.5 h-3.5" />
                </button>

                <NextLink href={`/DeckPage/${game.myDeckId}`}>
                    <button
                        type="button"
                        title="View decklist"
                        className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        aria-label="View decklist"
                    >
                        <List className="w-3.5 h-3.5" />
                    </button>
                </NextLink>

                <button
                    type="button"
                    onClick={() => onViewLog(game.gameId)}
                    title="View game log"
                    className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="View game log"
                >
                    <FileText className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
};
