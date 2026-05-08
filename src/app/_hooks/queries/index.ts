/**
 * Central export file for all query hooks
 */
export { useUserQuery } from './useUserQuery';
export { useActiveGameQuery } from './useActiveGameQuery';
export { useOngoingGamesQuery } from './useOngoingGamesQuery';
export { useAvailableLobbiesQuery } from './useAvailableLobbiesQuery';
export { useUnimplementedCardsQuery } from './useUnimplementedCardsQuery';
export { useImplementedCardsQuery } from './useImplementedCardsQuery';
export { useCardMapQuery } from './useCardMapQuery';
export { useCardVariantMapQuery } from './useCardVariantMapQuery';
export { useVariantPreferences } from './useVariantPreferencesQuery';
export { useCardMapCheckQuery } from './useCardMapCheckQuery';
export {
    useRuntimeSettings,
    useRuntimeSettingsQuery,
    useRuntimeSettingsFormState,
    useRuntimeSettingsMutation,
    dateTimeLocalToIso,
    type RuntimeSettings,
    type RuntimeSettingsPayload,
    type RuntimeSettingsFormState,
    type UseRuntimeSettingsResult,
} from './useRuntimeSettingsQuery';

export { useChangeUsernameMutation } from './useUserQuery';
export { useWelcomeMessageMutation } from './useUserQuery';

export { useChangeAvatarMutation } from './useUserQuery';
export { useChangeCardbackMutation } from './useUserQuery';
export { useChangeBannerMutation } from './useUserQuery';
export { useUsernameChangeInfoQuery } from './useUserQuery';

export {
    useLorcanaSetsQuery,
    type ILorcanaSetEntity,
} from './useLorcanaSetsQuery';

/* Global stats queries */
export {
    useSetGameStatsQuery,
    useWeeklyGameStatsQuery,
    useAvailableWeeksQuery,
    useAvailableSetIdsQuery,
} from './useGlobalStatsQuery';

/* Deck-related queries */
export { useDeckQuery } from './deck/useDeckQuery';
export { useFavouriteDeck } from './deck/useFavouriteDeck';
export { useDecksQuery, useRestoreDeckMutation } from './deck/useDecksQuery';
export { useDeckStatsQuery, useDeckStatsBatchQuery, useDeckStatIdsQuery } from './deck/useDeckStatsQuery';

/* Account / game history queries */
export {
    useGameHistoryQuery,
    useGameHistoryAvailableFiltersQuery,
    useMatchGamesQuery,
    useGameLogQuery,
    useGameStatsQuery,
    useMatchStatsQuery,
} from './useAccountQuery';
export type { GameHistoryFilters } from '@/app/_hooks/data/gameHistory.types';

/* Ranking queries */
export { useRankingQuery, useRankingForQueue, RANKING_QUERY_KEY } from './useRankingQuery';

/* Wallet / Tix queries */
export { useWalletQuery } from './useWalletQuery';

export { useSpectateGameMutation } from './useSpectateGameMutation';