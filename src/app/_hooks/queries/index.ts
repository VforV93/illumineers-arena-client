/**
 * Central export file for all query hooks
 */

export { useDecksQuery } from './deck/useDecksQuery';
export { useUserQuery } from './useUserQuery';
export { useOngoingGamesQuery } from './useOngoingGamesQuery';
export { useAvailableLobbiesQuery } from './useAvailableLobbiesQuery';
export { useUnimplementedCardsQuery } from './useUnimplementedCardsQuery';
export { useCardMapQuery } from './useCardMapQuery';
export { useCardVariantMapQuery } from './useCardVariantMapQuery';
export {
    useVariantPreferencesQuery,
    useSaveVariantPreferenceMutation,
} from './useVariantPreferencesQuery';

