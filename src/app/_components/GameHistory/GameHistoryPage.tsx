"use client";

import React, { useMemo, useState } from "react";
import { History, BarChart3, Trophy, TrendingUp, Percent, Download } from "lucide-react";
import { KpiCard } from "@/app/_components/Stats/KpiCard";
import { AppTabs } from "@/app/_components/ui/AppTabs/AppTabs";
import { GameLogDialog } from "./GameLogDialog";
import { DeckSummaryDialog } from "./DeckSummaryDialog";
import { AccountFilterBar } from "./GameHistoryFilterBar";
import { GamesTabContent } from "./GamesTabContent";
import { MatchesTabContent } from "./MatchesTabContent";
import { useAccountPageState } from "./useGameHistoryPageState";
import { normalizeGameRecord, groupBo3ByMatch } from "./historyUtils";
import { useGameHistoryQuery, useGameStatsQuery, useMatchStatsQuery } from "@/app/_hooks/queries";

export const HistoryMatchesPage: React.FC = () => {
    const [gameLogGameId, setGameLogGameId] = useState<string | null>(null);
    const [deckDialogState, setDeckDialogState] = useState<{ deckId: string; opponentName: string } | null>(null);

    const {
        userId,
        activeTab,
        setActiveTab,
        showBo1,
        showBo3,
        showBo3Checkbox,
        hasExplicitlyEmptyFilter,
        selectedSets,
        setSelectedSets,
        selectedQueues,
        setSelectedQueues,
        selectedFormats,
        setSelectedFormats,
        selectedModes,
        setSelectedModes,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        includeBo3InStats,
        setIncludeBo3InStats,
        setOptions,
        queueOptions,
        formatOptions,
        modeOptions,
        activeFilters,
        statsFilters,
        matchStatsFilters,
        isExporting,
        handleExport,
    } = useAccountPageState();

    // Data queries — disabled when any filter is explicitly empty (result set is known to be empty)
    const queriesEnabled = !hasExplicitlyEmptyFilter;
    const { data: gameStats } = useGameStatsQuery(statsFilters, queriesEnabled);
    const { data: matchStats } = useMatchStatsQuery(matchStatsFilters, queriesEnabled);

    const {
        data: bo1Data,
        isLoading: bo1Loading,
        fetchNextPage: fetchNextBo1,
        hasNextPage: hasNextBo1,
        isFetchingNextPage: isFetchingNextBo1,
    } = useGameHistoryQuery("bestOfOne", activeFilters, queriesEnabled);

    const bo1Games = useMemo(() => {
        if (!bo1Data) return [];
        return bo1Data.pages.flatMap((p) => p.games).map((g) => normalizeGameRecord(g, userId));
    }, [bo1Data, userId]);

    const {
        data: bo3Data,
        isLoading: bo3Loading,
        fetchNextPage: fetchNextBo3,
        hasNextPage: hasNextBo3,
        isFetchingNextPage: isFetchingNextBo3,
    } = useGameHistoryQuery("bestOfThree", activeFilters, queriesEnabled);

    const bo3Matches = useMemo(() => {
        if (!bo3Data) return [];
        return groupBo3ByMatch(
            bo3Data.pages.flatMap((p) => p.games).map((g) => normalizeGameRecord(g, userId))
        );
    }, [bo3Data, userId]);

    // Game-level KPI values
    const gamesPlayed = gameStats?.total ?? 0;
    const wins = gameStats?.wins ?? 0;
    const losses = gameStats?.losses ?? 0;
    const winRate = gamesPlayed > 0 ? (wins / gamesPlayed) * 100 : 0;
    const otpWinRate =
        gameStats && gameStats.otpGames > 0
            ? (gameStats.otpWins / gameStats.otpGames) * 100
            : 0;
    const otdWinRate =
        gameStats && gameStats.otdGames > 0
            ? (gameStats.otdWins / gameStats.otdGames) * 100
            : 0;

    // Match-level KPI values
    const matchesPlayed = matchStats?.totalMatches ?? 0;
    const matchWins = matchStats?.matchWins ?? 0;
    const matchLosses = matchStats?.matchLosses ?? 0;
    const matchWinRate = matchesPlayed > 0 ? (matchWins / matchesPlayed) * 100 : 0;
    const matchOtpWinRate =
        matchStats && matchStats.otpMatches > 0
            ? (matchStats.otpMatchWins / matchStats.otpMatches) * 100
            : 0;
    const matchOtdWinRate =
        matchStats && matchStats.otdMatches > 0
            ? (matchStats.otdMatchWins / matchStats.otdMatches) * 100
            : 0;

    const tabs = [
        ...(showBo1
            ? [
                  {
                      value: "games",
                      label: "Games",
                      content: (
                          <GamesTabContent
                              isLoading={bo1Loading}
                              games={bo1Games}
                              hasNextPage={hasNextBo1}
                              isFetchingNextPage={isFetchingNextBo1}
                              onFetchNextPage={() => void fetchNextBo1()}
                              onViewLog={setGameLogGameId}
                              onViewDeck={(deckId, oppName) => setDeckDialogState({ deckId, opponentName: oppName })}
                          />
                      ),
                  },
              ]
            : []),
        ...(showBo3
            ? [
                  {
                      value: "matches",
                      label: "Matches (Bo3)",
                      content: (
                          <MatchesTabContent
                              isLoading={bo3Loading}
                              matches={bo3Matches}
                              hasNextPage={hasNextBo3}
                              isFetchingNextPage={isFetchingNextBo3}
                              onFetchNextPage={() => void fetchNextBo3()}
                              myUserId={userId}
                              onViewLog={setGameLogGameId}
                              onViewDeck={(deckId, oppName) => setDeckDialogState({ deckId, opponentName: oppName })}
                          />
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6 pt-3">
            {/* Header */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
                        <History className="w-6 h-6 text-primary" />
                        Games History
                    </h1>
                    <button
                        type="button"
                        onClick={() => void handleExport()}
                        disabled={isExporting}
                        title={isExporting ? "Exporting..." : "Export selection as CSV"}
                        className="p-2 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                    >
                        {isExporting ? (
                            <span className="w-5 h-5 block border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Download className="w-5 h-5" />
                        )}
                    </button>
                </div>
                <p className="text-sm text-muted-foreground">
                    Your personal games history and performance stats.
                </p>
            </div>

            {/* Filter bar */}
            <AccountFilterBar
                setOptions={setOptions}
                queueOptions={queueOptions}
                formatOptions={formatOptions}
                modeOptions={modeOptions}
                selectedSets={selectedSets}
                selectedQueues={selectedQueues}
                selectedFormats={selectedFormats}
                selectedModes={selectedModes}
                startDate={startDate}
                endDate={endDate}
                onSetsChange={setSelectedSets}
                onQueuesChange={setSelectedQueues}
                onFormatsChange={setSelectedFormats}
                onModesChange={setSelectedModes}
                onDateChange={(s, e) => {
                    setStartDate(s);
                    setEndDate(e);
                }}
                showBo3Checkbox={showBo3Checkbox}
                includeBo3InStats={includeBo3InStats}
                onIncludeBo3Change={setIncludeBo3InStats}
            />

            {/* Game-level KPIs — hidden when any filter is explicitly empty */}
            {queriesEnabled && (
                <div className="flex flex-wrap gap-3">
                    <KpiCard
                        icon={<BarChart3 className="w-4 h-4" />}
                        label="Games Played"
                        value={gamesPlayed.toLocaleString()}
                    />
                    <KpiCard
                        icon={<Trophy className="w-4 h-4" />}
                        label="Wins"
                        value={wins.toLocaleString()}
                    />
                    <KpiCard
                        icon={<TrendingUp className="w-4 h-4" />}
                        label="Losses"
                        value={losses.toLocaleString()}
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="Win Rate"
                        value={`${winRate.toFixed(1)}%`}
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="OTP Win Rate"
                        value={`${otpWinRate.toFixed(1)}%`}
                        sub="On the play"
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="OTD Win Rate"
                        value={`${otdWinRate.toFixed(1)}%`}
                        sub="On the draw"
                    />
                </div>
            )}

            {/* Match-level KPIs — visible only on the Matches tab, and when queries are enabled */}
            {queriesEnabled && activeTab === "matches" && (
                <div className="flex flex-wrap gap-3">
                    <KpiCard
                        icon={<BarChart3 className="w-4 h-4" />}
                        label="Matches Played"
                        value={matchesPlayed.toLocaleString()}
                    />
                    <KpiCard
                        icon={<Trophy className="w-4 h-4" />}
                        label="Match Wins"
                        value={matchWins.toLocaleString()}
                    />
                    <KpiCard
                        icon={<TrendingUp className="w-4 h-4" />}
                        label="Match Losses"
                        value={matchLosses.toLocaleString()}
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="Match Win Rate"
                        value={`${matchWinRate.toFixed(1)}%`}
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="Match OTP WR"
                        value={`${matchOtpWinRate.toFixed(1)}%`}
                        sub="On the play"
                    />
                    <KpiCard
                        icon={<Percent className="w-4 h-4" />}
                        label="Match OTD WR"
                        value={`${matchOtdWinRate.toFixed(1)}%`}
                        sub="On the draw"
                    />
                </div>
            )}

            {/* Tabs */}
            {!hasExplicitlyEmptyFilter && tabs.length > 0 ? (
                <AppTabs
                    value={activeTab}
                    onValueChange={(v) => setActiveTab(v as "games" | "matches")}
                    tabs={tabs}
                />
            ) : (
                <div className="py-16 text-center text-muted-foreground">
                    No game history available for the current selection.
                </div>
            )}

            <GameLogDialog gameId={gameLogGameId} onClose={() => setGameLogGameId(null)} />
            <DeckSummaryDialog
                deckId={deckDialogState?.deckId ?? null}
                opponentName={deckDialogState?.opponentName ?? ""}
                onClose={() => setDeckDialogState(null)}
            />
        </div>
    );
};
