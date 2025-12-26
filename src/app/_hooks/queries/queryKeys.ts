/**
 * Centralized query keys for TanStack Query
 * All query keys are stored as constant arrays for type safety and easy invalidation
 */

// User-related query keys
export const USER_QUERY_KEYS = {
  ALL: ['user'] as const,
  DETAIL: ['user', 'detail'] as const,
  USERNAME_CHANGE_INFO: ['user', 'usernameChangeInfo'] as const,
} as const;

// Deck-related query keys
export const DECK_QUERY_KEYS = {
  ALL: ['decks'] as const,
  LISTS: ['decks', 'list'] as const,
  DETAIL: (id: string) => ['decks', 'detail', id] as const,
} as const;

// Game-related query keys
export const GAME_QUERY_KEYS = {
  ALL: ['games'] as const,
  ONGOING: ['games', 'ongoing'] as const,
  LOBBIES: ['games', 'lobbies'] as const,
} as const;

// Card-related query keys
export const CARD_QUERY_KEYS = {
  ALL: ['cards'] as const,
  MAP: ['cards', 'map'] as const,
  VARIANT_MAP: ['cards', 'variantMap'] as const,
  UNIMPLEMENTED: ['cards', 'unimplemented'] as const,
  DECK_LIST: (title: string, list: string) => ['cards', 'deckList', title, list] as const,
} as const;

// Preferences-related query keys
export const PREFERENCES_QUERY_KEYS = {
  ALL: ['preferences'] as const,
  VARIANTS: ['preferences', 'variants'] as const,
} as const;


