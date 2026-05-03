import { useQuery } from '@tanstack/react-query';
import { GAME_QUERY_KEYS } from './queryKeys';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';

interface GameFormat {
    LorcanaFormat: LorcanaGameFormat;
    gamesToWinMode: GamesToWinMode;
    matchmakingType?: string;
}

/** Preview for one ongoing match (server omits private games from per-format lists). */
interface OngoingGamePreview {
    id: string;
    isPrivate: boolean;
    player1Id: string;
    player2Id: string;
    player1Username: string;
    player2Username: string;
    // Enriched game state fields
    player1Lore: number;
    player2Lore: number;
    turnNumber: number;
    player1InkColors: string[];
    player2InkColors: string[];
    player1Role: string;
    player2Role: string;
    player1Avatar: string;
    player2Avatar: string;
    spectatorCount: number;
    player1RankTier?: string | null;
    player1RankSubTier?: number | null;
    player2RankTier?: string | null;
    player2RankSubTier?: number | null;
}

interface OngoingGamesByFormat {
    format: GameFormat;
    numberOfOngoingGames: number;
    ongoingGames: OngoingGamePreview[];
}

interface OngoingGamesSummary {
    numberOfOngoingGames: number;
    numberOfOngoingBotGames: number;
    ongoingGames: OngoingGamesByFormat[];
}

interface QueueLength {
    format: GameFormat;
    length: number;
}

export interface OngoingGamesData {
    ongoingGames: OngoingGamesSummary;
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
    //     ({ format }) => format === 'core'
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

