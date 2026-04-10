"use client";

import React from "react";
import { GameHistoryRow } from "./GameHistoryRow";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

interface GamesTabContentProps {
    isLoading: boolean;
    games: IMyGameRecord[];
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    onFetchNextPage: () => void;
    onViewLog: (gameId: string) => void;
    onViewDeck: (deckId: string, opponentName: string) => void;
}

export const GamesTabContent: React.FC<GamesTabContentProps> = ({
    isLoading,
    games,
    hasNextPage,
    isFetchingNextPage,
    onFetchNextPage,
    onViewLog,
    onViewDeck,
}) => (
    <div className="space-y-0">
        {isLoading && (
            <div className="py-12 text-center text-sm text-muted-foreground">
                Loading games...
            </div>
        )}
        {!isLoading && games.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
                No games found.
            </div>
        )}
        {games.map((game) => (
            <GameHistoryRow key={game.gameId} game={game} onViewLog={onViewLog} onViewDeck={onViewDeck} />
        ))}
        {hasNextPage && (
            <div className="pt-4 flex justify-center">
                <button
                    type="button"
                    onClick={onFetchNextPage}
                    disabled={isFetchingNextPage}
                    className="px-4 py-2 text-sm rounded-md bg-muted hover:bg-muted/80 text-foreground disabled:opacity-50 transition-colors"
                >
                    {isFetchingNextPage ? "Loading..." : "Load more"}
                </button>
            </div>
        )}
    </div>
);
