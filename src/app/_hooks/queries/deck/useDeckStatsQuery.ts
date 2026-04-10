import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useUser } from "@/app/_contexts/User.context";
import { getDeckStatsFromServer, getDeckStatsBatchFromServer, getDeckStatIdsFromServer } from "@/app/_hooks/data/decks";
import { DECK_STATS_QUERY_KEYS } from "../queryKeys";
import type { IDeckStatsEntity } from "@/app/_hooks/data/deckStats.types";

export const useDeckStatsQuery = (deckId: string | undefined) => {
    const { user } = useUser();
    const { data: session } = useSession();
    const isAuthenticated = !!session?.user?.userId && !!user?.authenticated;

    return useQuery<IDeckStatsEntity | null>({
        queryKey: deckId ? DECK_STATS_QUERY_KEYS.DETAIL(deckId) : DECK_STATS_QUERY_KEYS.DETAIL(""),
        queryFn: async () => {
            if (!deckId || !isAuthenticated) return null;
            return getDeckStatsFromServer(deckId);
        },
        enabled: !!deckId && isAuthenticated,
        staleTime: 60 * 1000, // 1 min
    });
};

export const useDeckStatsBatchQuery = (deckIds: string[]) => {
    const { user } = useUser();
    const { data: session } = useSession();
    const isAuthenticated = !!session?.user?.userId && !!user?.authenticated;

    return useQuery<IDeckStatsEntity[]>({
        queryKey: DECK_STATS_QUERY_KEYS.BATCH(deckIds),
        queryFn: async () => {
            if (deckIds.length === 0 || !isAuthenticated) return [];
            return getDeckStatsBatchFromServer(deckIds);
        },
        enabled: deckIds.length > 0 && isAuthenticated,
        staleTime: 60 * 1000,
    });
};

export const useDeckStatIdsQuery = () => {
    const { user } = useUser();
    const { data: session } = useSession();
    const isAuthenticated = !!session?.user?.userId && !!user?.authenticated;

    return useQuery<string[]>({
        queryKey: DECK_STATS_QUERY_KEYS.IDS,
        queryFn: async () => {
            if (!isAuthenticated) return [];
            return getDeckStatIdsFromServer();
        },
        enabled: isAuthenticated,
        staleTime: 60 * 1000,
    });
};
