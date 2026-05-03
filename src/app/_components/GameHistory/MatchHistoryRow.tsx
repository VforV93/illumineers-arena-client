"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Bot, Clipboard } from "lucide-react";
import PlayerAvatar from "@/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar";
import { InkColorIcons } from "@/app/_components/DeckPage/DeckStats/InkColorIcons";
import { GameHistoryRow } from "./GameHistoryRow";
import { normalizeGameRecord, formatTimeAgo } from "./historyUtils";
import { ResultBadge, OtpBadge, scoreToResult, isBot } from "./shared";
import { RankChangeIndicator } from "./RankChangeIndicator";
import { useMatchGamesQuery } from "@/app/_hooks/queries";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";
import type { Role } from "@/app/_utils/roleUtils";

interface MatchHistoryRowProps {
    game: IMyGameRecord;
    myUserId: string;
    onViewLog: (gameId: string) => void;
    onViewDeck: (deckId: string, opponentName: string) => void;
}

export const MatchHistoryRow: React.FC<MatchHistoryRowProps> = ({ game, myUserId, onViewLog, onViewDeck }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const myColors = game.myDeckColors ? game.myDeckColors.join("/") : null;
    const oppColors = game.opponentDeckColors ? game.opponentDeckColors.join("/") : null;
    const score = game.bo3Score ?? "0-0";
    const opponentIsBot = isBot(game.matchmakingType);

    const { data: matchGames, isLoading: isLoadingGames } = useMatchGamesQuery(
        isExpanded ? game.matchId : undefined
    );

    const normalizedGames = matchGames
        ? matchGames.map((g) => ({ ...normalizeGameRecord(g, myUserId), rankChange: undefined }))
        : [];

    const handleCopyMatchId = () => {
        navigator.clipboard.writeText(game.matchId).catch(() => {});
    };

    // Compute authoritative match-level result, overriding score-based result for mid-match forfeits
    const forfeitingId = game.bo3SetEndResult?.concedingPlayerId ?? game.bo3SetEndResult?.timeoutPlayerId;
    const matchResult = forfeitingId
        ? (forfeitingId === myUserId ? "loss" as const : "win" as const)
        : scoreToResult(score);

    return (
        <div className="border-b border-border/50 last:border-b-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors">
                <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                    aria-label={isExpanded ? "Collapse match" : "Expand match"}
                >
                    {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                    ) : (
                        <ChevronDown className="w-4 h-4" />
                    )}
                </button>

                <ResultBadge result={matchResult} />

                <span className="text-sm font-bold text-foreground shrink-0">{score}</span>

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

                <OtpBadge wasOtp={game.wasOtp} />

                <RankChangeIndicator rankChange={game.rankChange} />

                <span className="text-xs text-muted-foreground ml-auto">
                    {formatTimeAgo(game.endedAt)}
                </span>

                <button
                    type="button"
                    onClick={handleCopyMatchId}
                    title="Copy Match ID"
                    className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                    aria-label="Copy Match ID"
                >
                    <Clipboard className="w-3.5 h-3.5" />
                </button>
            </div>

            {isExpanded && (
                <div className="ml-6 pl-3 border-l-2 border-border mb-2">
                    {isLoadingGames && (
                        <div className="py-3 text-sm text-muted-foreground">
                            Loading games...
                        </div>
                    )}
                    {!isLoadingGames && normalizedGames.length === 0 && (
                        <div className="py-3 text-sm text-muted-foreground">
                            No individual games found.
                        </div>
                    )}
                    {!isLoadingGames &&
                        normalizedGames.map((g) => (
                            <GameHistoryRow key={g.gameId} game={g} onViewLog={onViewLog} onViewDeck={onViewDeck} />
                        ))}
                </div>
            )}
        </div>
    );
};
