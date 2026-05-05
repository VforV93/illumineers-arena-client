"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Clipboard } from "lucide-react";
import { GameHistoryRow } from "./GameHistoryRow";
import { normalizeGameRecord, formatTimeAgo, getMatchResult } from "./historyUtils";
import { ResultBadge, OtpBadge, ColorMatchup, OpponentInfo } from "./shared";
import { RankChangeIndicator } from "./RankChangeIndicator";
import { useMatchGamesQuery } from "@/app/_hooks/queries";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

interface MatchHistoryRowProps {
    game: IMyGameRecord;
    myUserId: string;
    onViewLog: (gameId: string) => void;
    onViewDeck: (deckId: string, opponentName: string) => void;
}

export const MatchHistoryRow: React.FC<MatchHistoryRowProps> = ({ game, myUserId, onViewLog, onViewDeck }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const myColors = game.myDeckColors ? game.myDeckColors.join("/") : undefined;
    const oppColors = game.opponentDeckColors ? game.opponentDeckColors.join("/") : undefined;
    const score = game.bo3Score ?? "0-0";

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
    const matchResult = getMatchResult(game, myUserId);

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

                <ColorMatchup myColors={myColors} oppColors={oppColors} />

                <OpponentInfo opponentSnapshot={game.opponentSnapshot} matchmakingType={game.matchmakingType} />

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
