import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
    getGameHistoryFromServer,
    getGameHistoryAvailableFiltersFromServer,
    getMatchGamesFromServer,
    getGameLogFromServer,
    getGameStatsFromServer,
    getMatchStatsFromServer,
} from "@/app/_hooks/data/gameHistory";
import { useIsAuthenticated } from "@/app/_hooks/useIsAuthenticated";
import { ACCOUNT_QUERY_KEYS } from "./queryKeys";
import type {
    IGameHistoryPage,
    IGameRecordClient,
    IGameStats,
    IMatchStats,
    GameHistoryFilters,
} from "@/app/_hooks/data/gameHistory.types";
import type { AvailableFilters } from "@/app/_hooks/data/deckStats.types";

export type { GameHistoryFilters };

export const useGameHistoryAvailableFiltersQuery = () => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<AvailableFilters>({
        queryKey: ACCOUNT_QUERY_KEYS.GAME_HISTORY_FILTERS,
        queryFn: getGameHistoryAvailableFiltersFromServer,
        enabled: isAuthenticated,
        staleTime: 60 * 1000,
    });
};

export const useGameHistoryQuery = (
    mode: "bestOfOne" | "bestOfThree",
    filters: GameHistoryFilters = {},
    enabled = true
) => {
    const isAuthenticated = useIsAuthenticated();

    return useInfiniteQuery<IGameHistoryPage, Error>({
        queryKey: ACCOUNT_QUERY_KEYS.GAME_HISTORY(mode, filters),
        queryFn: async ({ pageParam }) => {
            return getGameHistoryFromServer({
                cursor: pageParam as string | undefined,
                limit: 20,
                mode,
                setIds: filters.setIds,
                matchmakingTypes: filters.matchmakingTypes,
                gameFormats: filters.gameFormats,
                startDate: filters.startDate,
                endDate: filters.endDate,
            });
        },
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
        enabled: isAuthenticated && enabled,
        staleTime: 60 * 1000,
    });
};

export const useMatchGamesQuery = (matchId: string | undefined) => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<IGameRecordClient[]>({
        queryKey: matchId
            ? ACCOUNT_QUERY_KEYS.MATCH_GAMES(matchId)
            : ACCOUNT_QUERY_KEYS.MATCH_GAMES(""),
        queryFn: async () => {
            if (!matchId) return [];
            return getMatchGamesFromServer(matchId);
        },
        enabled: !!matchId && isAuthenticated,
        staleTime: 5 * 60 * 1000,
    });
};

export const useGameLogQuery = (gameId: string | undefined) => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<unknown[]>({
        queryKey: gameId
            ? ACCOUNT_QUERY_KEYS.GAME_LOG(gameId)
            : ACCOUNT_QUERY_KEYS.GAME_LOG(""),
        queryFn: async () => {
            if (!gameId) return [];
            return getGameLogFromServer(gameId);
        },
        enabled: !!gameId && isAuthenticated,
        staleTime: Infinity, // Logs never change
    });
};

export const useGameStatsQuery = (filters: GameHistoryFilters = {}, enabled = true) => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<IGameStats>({
        queryKey: ACCOUNT_QUERY_KEYS.GAME_STATS(filters),
        queryFn: () =>
            getGameStatsFromServer({
                setIds: filters.setIds,
                matchmakingTypes: filters.matchmakingTypes,
                gameFormats: filters.gameFormats,
                modes: filters.modes,
                startDate: filters.startDate,
                endDate: filters.endDate,
            }),
        enabled: isAuthenticated && enabled,
        staleTime: 60 * 1000,
    });
};

export const useMatchStatsQuery = (filters: GameHistoryFilters = {}, enabled = true) => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<IMatchStats>({
        queryKey: ACCOUNT_QUERY_KEYS.MATCH_STATS(filters),
        queryFn: () =>
            getMatchStatsFromServer({
                setIds: filters.setIds,
                matchmakingTypes: filters.matchmakingTypes,
                gameFormats: filters.gameFormats,
                startDate: filters.startDate,
                endDate: filters.endDate,
            }),
        enabled: isAuthenticated && enabled,
        staleTime: 60 * 1000,
    });
};
