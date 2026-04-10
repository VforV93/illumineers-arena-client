import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/_hooks/data/apiClient";
import { GLOBAL_STATS_QUERY_KEYS } from "./queryKeys";
import type {
    ISetGameStatsEntity,
    IWeeklyGameStatsEntity,
    IWeekSummary,
} from "@/app/_hooks/data/globalStats.types";

async function fetchSetGameStats(setId: string): Promise<ISetGameStatsEntity | null> {
    const res = await apiClient.get<{ success: boolean; stats: ISetGameStatsEntity | null }>(`/global-stats/set/${setId}`);
    return res.stats;
}

async function fetchWeeklyGameStats(weekId: string): Promise<IWeeklyGameStatsEntity | null> {
    const res = await apiClient.get<{ success: boolean; stats: IWeeklyGameStatsEntity | null }>(`/global-stats/weekly/${weekId}`);
    return res.stats;
}

async function fetchAvailableSetIds(): Promise<string[]> {
    const res = await apiClient.get<{ success: boolean; setIds: string[] }>("/global-stats/available-sets");
    return res.setIds;
}

async function fetchAvailableWeeks(): Promise<IWeekSummary[]> {
    const res = await apiClient.get<{ success: boolean; weeks: IWeekSummary[] }>("/global-stats/week-list");
    return res.weeks;
}

/**
 * Fetch all-time game stats for a specific Lorcana set.
 */
export function useSetGameStatsQuery(setId: string, enabled = true) {
    return useQuery<ISetGameStatsEntity | null>({
        queryKey: GLOBAL_STATS_QUERY_KEYS.SET(setId),
        queryFn: () => fetchSetGameStats(setId),
        enabled: enabled && !!setId,
        staleTime: 5 * 60 * 1000,
        retry: 0,
    });
}

/**
 * Fetch game stats for a specific ISO calendar week.
 */
export function useWeeklyGameStatsQuery(weekId: string | undefined, enabled = true) {
    return useQuery<IWeeklyGameStatsEntity | null>({
        queryKey: GLOBAL_STATS_QUERY_KEYS.WEEKLY(weekId ?? ""),
        queryFn: () => fetchWeeklyGameStats(weekId!),
        enabled: enabled && !!weekId,
        staleTime: 5 * 60 * 1000,
        retry: 0,
    });
}

/**
 * Fetch the list of setIds that have aggregated stats (for filtering the set dropdown).
 */
export function useAvailableSetIdsQuery() {
    return useQuery<string[]>({
        queryKey: GLOBAL_STATS_QUERY_KEYS.AVAILABLE_SETS,
        queryFn: fetchAvailableSetIds,
        staleTime: 5 * 60 * 1000,
        retry: 0,
    });
}

/**
 * Fetch the list of available weeks (for the week navigator).
 */
export function useAvailableWeeksQuery(enabled = true) {
    return useQuery<IWeekSummary[]>({
        queryKey: GLOBAL_STATS_QUERY_KEYS.WEEK_LIST,
        queryFn: fetchAvailableWeeks,
        enabled,
        staleTime: 5 * 60 * 1000,
        retry: 0,
    });
}
