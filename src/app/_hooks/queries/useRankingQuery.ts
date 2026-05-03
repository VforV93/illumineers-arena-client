import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/_hooks/data/apiClient";
import { RANKING_QUERY_KEYS } from "./queryKeys";
import type { IRankingSummary, IRankingTierConfig } from "@/app/_constants/rankingTypes";

interface RankingResponse {
    success: boolean;
    ranking: Record<string, IRankingSummary> | null;
    masterRanks?: Record<string, { rank: number; total: number }>;
    tierConfig?: IRankingTierConfig;
}

async function fetchRanking(): Promise<RankingResponse> {
    return apiClient.get<RankingResponse>("/get-ranking");
}

export const RANKING_QUERY_KEY = RANKING_QUERY_KEYS.ALL;

export function useRankingQuery() {
    const query = useQuery({
        queryKey: RANKING_QUERY_KEYS.ALL,
        queryFn: fetchRanking,
        staleTime: 30 * 1000, // 30 seconds
        refetchOnWindowFocus: true,
    });

    return {
        ranking: query.data?.ranking ?? null,
        masterRanks: query.data?.masterRanks ?? null,
        tierConfig: query.data?.tierConfig ?? null,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

/**
 * Get ranking for a specific queue key (e.g. "Ranked:core:bestOfOne")
 */
export function useRankingForQueue(queueKey: string | null) {
    const { ranking, isLoading, error } = useRankingQuery();

    const entry = queueKey && ranking ? ranking[queueKey] : null;

    return {
        entry,
        isLoading,
        error,
    };
}
