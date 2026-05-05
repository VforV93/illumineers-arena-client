import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/_hooks/data/apiClient";
import { WALLET_QUERY_KEYS } from "./queryKeys";
import type { ITixLedgerEntry } from "@/app/_constants/rankingTypes";

interface WalletResponse {
    success: boolean;
    tixBalance: number;
    recentTransactions: ITixLedgerEntry[];
}

async function fetchWallet(): Promise<WalletResponse> {
    return apiClient.get<WalletResponse>("/get-wallet");
}

export function useWalletQuery() {
    const query = useQuery({
        queryKey: WALLET_QUERY_KEYS.ALL,
        queryFn: fetchWallet,
        staleTime: 60 * 1000, // 60 seconds
        refetchOnWindowFocus: true,
    });

    return {
        tixBalance: query.data?.tixBalance ?? 0,
        recentTransactions: query.data?.recentTransactions ?? [],
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}
