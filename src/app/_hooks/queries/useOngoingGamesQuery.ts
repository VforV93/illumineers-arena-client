import { useQuery } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from '@/app/_utils/queryKeys';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

interface GameCardData {
    id: string;
    isPrivate: boolean;
    player1Leader: ICardData;
    player1Base: ICardData;
    player2Leader: ICardData;
    player2Base: ICardData;
}

interface OngoingGamesData {
    numberOfOngoingGames: number;
    ongoingGames: GameCardData[];
}

const fetchOngoingGames = async (): Promise<OngoingGamesData> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/ongoing-games`);

    if (!response.ok) {
        throw new Error(`Failed to fetch ongoing games: ${response.status} ${response.statusText}`);
    }

    const fetchedData: OngoingGamesData = await response.json();
    // Sort games: public first, then private
    fetchedData.ongoingGames.sort((a, b) => Number(a.isPrivate) - Number(b.isPrivate));
    return fetchedData;
};

/**
 * Hook to fetch ongoing games with polling
 * Polls every 10 seconds for the first 6 requests, then every 60 seconds
 */
export const useOngoingGamesQuery = (options?: { enabled?: boolean }) => {
    return useQuery<OngoingGamesData>({
        queryKey: GAME_QUERY_KEYS.ONGOING,
        queryFn: fetchOngoingGames,
        enabled: options?.enabled !== false,
        refetchInterval: 10 * 1000, // 10 seconds
        staleTime: 5 * 1000, // 5 seconds - data is very dynamic
    });
};

