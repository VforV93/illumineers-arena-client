"use client";

import React from "react";
import { AppButton } from "@/app/_components/ui/AppButton/AppButton";
import { MatchHistoryRow } from "./MatchHistoryRow";
import type { IMyGameRecord } from "@/app/_hooks/data/gameHistory.types";

interface MatchesTabContentProps {
    isLoading: boolean;
    matches: IMyGameRecord[];
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    onFetchNextPage: () => void;
    myUserId: string;
    onViewLog: (gameId: string) => void;
    onViewDeck: (deckId: string, opponentName: string) => void;
}

export const MatchesTabContent: React.FC<MatchesTabContentProps> = ({
    isLoading,
    matches,
    hasNextPage,
    isFetchingNextPage,
    onFetchNextPage,
    myUserId,
    onViewLog,
    onViewDeck,
}) => (
    <div className="space-y-0">
        {isLoading && (
            <div className="py-12 text-center text-sm text-muted-foreground">
                Loading matches...
            </div>
        )}
        {!isLoading && matches.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
                No matches found.
            </div>
        )}
        {matches.map((match) => (
            <MatchHistoryRow
                key={match.matchId}
                game={match}
                myUserId={myUserId}
                onViewLog={onViewLog}
                onViewDeck={onViewDeck}
            />
        ))}
        {hasNextPage && (
            <div className="pt-4 flex justify-center">
                <AppButton
                    variant="secondary"
                    size="sm"
                    onClick={onFetchNextPage}
                    disabled={isFetchingNextPage}
                >
                    {isFetchingNextPage ? "Loading..." : "Load more"}
                </AppButton>
            </div>
        )}
    </div>
);
