import { useQuery } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from './queryKeys';
import { ICardData } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { LorcanaGameFormat } from '@/app/_constants/constants';


//todo: da rivedere
export interface GameCardData {
    id: string;
    isPrivate: boolean;
    player1Leader: ICardData;
    player1Base: ICardData;
    player2Leader: ICardData;
    player2Base: ICardData;
}

export interface QueueLength {
    format: string;
    length: number;
}

export interface OngoingGamesData {
    numberOfOngoingGames: number;
    ongoingGames: GameCardData[];
    queueLengths: QueueLength[];
}

interface OngoingGamesApiResponse extends Omit<OngoingGamesData, 'queueLengths'> {
    queueLengths: QueueLength[];
}

const fetchOngoingGames = async (): Promise<OngoingGamesData> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/ongoing-games`);

    if (!response.ok) {
        throw new Error(`Failed to fetch ongoing games: ${response.status} ${response.statusText}`);
    }

    const fetchedData: OngoingGamesApiResponse = await response.json();
    // fetchedData.ongoingGames.sort((a, b) => Number(a.isPrivate) - Number(b.isPrivate));
    const queueLengths = fetchedData.queueLengths.filter(
        ({ format }) => format === 'constructed'
    );
    return { ...fetchedData, queueLengths };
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

