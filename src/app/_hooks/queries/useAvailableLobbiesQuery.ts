import { useQuery } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from '@/app/_utils/queryKeys';
import { ILobby } from '@/app/_components/HomePage/HomePageTypes';

const fetchLobbies = async (): Promise<ILobby[]> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/available-lobbies`);
    if (!response.ok) {
        throw new Error(`Error fetching lobbies: ${response.statusText}`);
    }
    const data: ILobby[] = await response.json();
    return data;
};

/**
 * Hook to fetch available lobbies with polling
 * Polls every 10 seconds for the first 6 requests, then every 60 seconds
 */
export const useAvailableLobbiesQuery = (options?: { enabled?: boolean }) => {
    return useQuery<ILobby[]>({
        queryKey: GAME_QUERY_KEYS.LOBBIES,
        queryFn: fetchLobbies,
        enabled: options?.enabled !== false,
        refetchInterval: 10 * 1000, // 10 seconds
        staleTime: 5 * 1000, // 5 seconds - data is very dynamic
    });
};

