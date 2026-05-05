"use client";

import React from "react";
import { Clipboard, List, FileText } from "lucide-react";
import { formatTimeAgo } from "./historyUtils";
import { ResultBadge, OtpBadge, ColorMatchup, OpponentInfo } from "./shared";
import { RankChangeIndicator } from "./RankChangeIndicator";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

interface GameHistoryRowProps {
    game: IMyGameRecord;
    onViewLog: (gameId: string) => void;
    onViewDeck: (deckId: string, opponentName: string) => void;
}

function Dot() {
    return <span className="text-muted-foreground/50 text-xs select-none">&middot;</span>;
}

export const GameHistoryRow: React.FC<GameHistoryRowProps> = ({ game, onViewLog, onViewDeck }) => {
    const myColors = game.myDeckColors ? game.myDeckColors.join("/") : undefined;
    const oppColors = game.opponentDeckColors ? game.opponentDeckColors.join("/") : undefined;

    const handleCopyId = () => {
        navigator.clipboard.writeText(game.gameId).catch(() => {});
    };

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors border-b border-border/50 last:border-b-0">
            <ResultBadge result={game.result} />

            <ColorMatchup myColors={myColors} oppColors={oppColors} />

            <OpponentInfo opponentSnapshot={game.opponentSnapshot} matchmakingType={game.matchmakingType} />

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
                <RankChangeIndicator rankChange={game.rankChange} />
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

                <button
                    type="button"
                    onClick={() => onViewDeck(game.myDeckId, game.opponentSnapshot.username)}
                    title="View decklist"
                    className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="View decklist"
                >
                    <List className="w-3.5 h-3.5" />
                </button>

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
