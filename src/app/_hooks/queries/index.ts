/**
 * Central export file for all query hooks
 */

export { useDecksQuery } from './useDecksQuery';
export { useUserQuery } from './useUserQuery';
export {
    useDeleteDecksMutation,
    useToggleFavoriteDeckMutation,
    useSaveDeckMutation,
    useDeckQuery,
} from './useDeckMutations';
export { useOngoingGamesQuery } from './useOngoingGamesQuery';
export { useAvailableLobbiesQuery } from './useAvailableLobbiesQuery';
export { useUnimplementedCardsQuery } from './useUnimplementedCardsQuery';
export { useCardMapQuery } from './useCardMapQuery';
export { useCardVariantMapQuery } from './useCardVariantMapQuery';
export {
    useVariantPreferencesQuery,
    useSaveVariantPreferenceMutation,
} from './useVariantPreferencesQuery';

