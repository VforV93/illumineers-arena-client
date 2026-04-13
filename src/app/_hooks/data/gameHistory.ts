import { apiClient } from "./apiClient";
import type { AvailableFilters } from "./deckStats.types";
import type { IGameHistoryPage, IGameRecordClient, IGameStats, IMatchStats } from "./gameHistory.types";

const emptyAvailableFilters: AvailableFilters = {
    setIds: [],
    matchmakingTypes: [],
    formats: [],
    modes: [],
};

/** Appends common filter params shared across all game-history endpoints. */
function appendFilterParams(
    query: URLSearchParams,
    params: {
        setIds?: string[];
        matchmakingTypes?: string[];
        gameFormats?: string[];
        startDate?: string;
        endDate?: string;
    }
): void {
    if (params.setIds?.length) query.set("setIds", params.setIds.join(","));
    if (params.matchmakingTypes?.length) query.set("matchmakingTypes", params.matchmakingTypes.join(","));
    if (params.gameFormats?.length) query.set("gameFormats", params.gameFormats.join(","));
    if (params.startDate) query.set("startDate", params.startDate);
    if (params.endDate) query.set("endDate", params.endDate);
}

export const getGameHistoryFromServer = async (params: {
    cursor?: string;
    limit?: number;
    mode?: string;
    setIds?: string[];
    matchmakingTypes?: string[];
    gameFormats?: string[];
    startDate?: string;
    endDate?: string;
}): Promise<IGameHistoryPage> => {
    const query = new URLSearchParams();
    if (params.cursor) query.set("cursor", params.cursor);
    if (params.limit) query.set("limit", String(params.limit));
    if (params.mode) query.set("mode", params.mode);
    appendFilterParams(query, params);
    const qs = query.toString();
    const res = await apiClient.get<{
        success: boolean;
        games: IGameRecordClient[];
        nextCursor: string | null;
    }>(`/account/game-history${qs ? `?${qs}` : ""}`);
    return { games: res.games, nextCursor: res.nextCursor };
};

/**
 * Fetches ALL game records for export (loops through all pages).
 * Returns a flat array of all matching records.
 */
export const getAllGameHistoryFromServer = async (params: {
    mode: string;
    setIds?: string[];
    matchmakingTypes?: string[];
    gameFormats?: string[];
    startDate?: string;
    endDate?: string;
}): Promise<IGameRecordClient[]> => {
    const allGames: IGameRecordClient[] = [];
    let cursor: string | undefined;
    const pageSize = 50; // max the backend allows

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const page = await getGameHistoryFromServer({
            cursor,
            limit: pageSize,
            mode: params.mode,
            setIds: params.setIds,
            matchmakingTypes: params.matchmakingTypes,
            gameFormats: params.gameFormats,
            startDate: params.startDate,
            endDate: params.endDate,
        });
        allGames.push(...page.games);
        if (!page.nextCursor) break;
        cursor = page.nextCursor;
    }

    return allGames;
};

export const getMatchGamesFromServer = async (
    matchId: string
): Promise<IGameRecordClient[]> => {
    const res = await apiClient.get<{
        success: boolean;
        games: IGameRecordClient[];
    }>(`/account/match-games/${matchId}`);
    return res.games;
};

export const getGameLogFromServer = async (
    gameId: string
): Promise<unknown[]> => {
    const res = await apiClient.get<{
        success: boolean;
        log: unknown[];
    }>(`/account/game-log/${gameId}`);
    return res.log;
};

export const getMatchStatsFromServer = async (params: {
    setIds?: string[];
    matchmakingTypes?: string[];
    gameFormats?: string[];
    startDate?: string;
    endDate?: string;
}): Promise<IMatchStats> => {
    const query = new URLSearchParams();
    appendFilterParams(query, params);
    const qs = query.toString();
    const res = await apiClient.get<{ success: boolean; stats: IMatchStats }>(
        `/account/match-stats${qs ? `?${qs}` : ""}`
    );
    return res.stats;
};

/** Distinct filter axes from the user's finished games (single small round-trip). */
export const getGameHistoryAvailableFiltersFromServer = async (): Promise<AvailableFilters> => {
    const res = await apiClient.get<{ success: boolean; filters: AvailableFilters }>(
        "/account/game-history-filters"
    );
    return res.filters ?? emptyAvailableFilters;
};

export const getGameStatsFromServer = async (params: {
    setIds?: string[];
    matchmakingTypes?: string[];
    gameFormats?: string[];
    modes?: string[];
    startDate?: string;
    endDate?: string;
}): Promise<IGameStats> => {
    const query = new URLSearchParams();
    appendFilterParams(query, params);
    if (params.modes?.length) query.set("modes", params.modes.join(","));
    const qs = query.toString();
    const res = await apiClient.get<{ success: boolean; stats: IGameStats }>(
        `/account/game-stats${qs ? `?${qs}` : ""}`
    );
    return res.stats;
};
