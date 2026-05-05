import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/_hooks/data/apiClient";
import { RANKING_QUERY_KEYS } from "./queryKeys";

export function useRankingConfigReloadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            return apiClient.post("/admin/ranking-config/reload", {});
        },
        onSuccess: () => {
            // Invalidate ranking query so tierConfig refreshes from the newly reloaded config
            queryClient.invalidateQueries({ queryKey: RANKING_QUERY_KEYS.ALL });
        },
    });
}
