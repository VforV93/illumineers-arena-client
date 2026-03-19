import { useQuery } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from './queryKeys';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';



interface OngoingGame {
    id: string;
    isPrivate: boolean;
    player1Id: string;
    player2Id: string;
}

interface GameCardData {
    numberOfOngoingGames: number;
    ongoingGames: OngoingGame[];
}
interface QueueLength {
    format: {
        LorcanaFormat: LorcanaGameFormat;
        gamesToWinMode: GamesToWinMode;
    };
    length: number;
}

interface OngoingGamesData {
    ongoingGames: GameCardData;
    queueLengths: QueueLength[];
}

const fetchOngoingGames = async (): Promise<OngoingGamesData> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/ongoing-games`);

    if (!response.ok) {
        throw new Error(`Failed to fetch ongoing games: ${response.status} ${response.statusText}`);
    }

    const fetchedData: OngoingGamesData = await response.json();
    // fetchedData.ongoingGames.sort((a, b) => Number(a.isPrivate) - Number(b.isPrivate));
    // const queueLengths = fetchedData.queueLengths.filter(
    //     ({ format }) => format === 'constructed'
    // );
    return fetchedData;
};

/**
 * Hook to fetch ongoing games with polling.
 * Polls every 10 seconds for the first 6 requests, then every 60 seconds.
 */
export const useOngoingGamesQuery = (options?: { enabled?: boolean }) => {
    return useQuery<OngoingGamesData>({
        queryKey: GAME_QUERY_KEYS.ONGOING,
        queryFn: fetchOngoingGames,
        enabled: options?.enabled !== false,
        refetchInterval: (query) =>
            (query.state.dataUpdateCount >= 6 ? 60 : 10) * 1000,
        staleTime: 5 * 1000,
    });
};

