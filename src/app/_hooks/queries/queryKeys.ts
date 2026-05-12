/**
 * Centralized query keys for TanStack Query
 * All query keys are stored as constant arrays for type safety and easy invalidation
 */

import { Role } from "@/app/_utils/roleUtils";
import type { GameHistoryFilters } from "@/app/_hooks/data/gameHistory.types";

// User-related query keys
export const USER_QUERY_KEYS = {
  ALL: ['user'] as const,
  DETAIL: ['user', 'detail'] as const,
  USERNAME_CHANGE_INFO: ['user', 'usernameChangeInfo'] as const,
  KOFI_LINK_STATUS: ['user', 'kofiLinkStatus'] as const,
} as const;

// Deck-related query keys
export const DECK_QUERY_KEYS = {
  ALL: ['decks'] as const,
  LISTS: (role: Role | undefined) => ['decks', 'list', role] as const,
  DETAIL: (id: string) => ['decks', 'detail', id] as const,
} as const;

// Game-related query keys
export const GAME_QUERY_KEYS = {
  ALL: ['games'] as const,
  ONGOING: ['games', 'ongoing'] as const,
  LOBBIES: ['games', 'lobbies'] as const,
  ACTIVE_GAME: ['games', 'active-game'] as const,
} as const;

// Card-related query keys
export const CARD_QUERY_KEYS = {
  ALL: ['cards'] as const,
  MAP: ['cards', 'map'] as const,
  VARIANT_MAP: (role: Role | undefined) => ['cards', 'variantMap', role] as const,
  UNIMPLEMENTED: ['cards', 'unimplemented'] as const,
  IMPLEMENTED: ['cards', 'implemented'] as const,
  DECK_LIST: (title: string, list: string) => ['cards', 'deckList', title, list] as const,
} as const;

// Preferences-related query keys
export const PREFERENCES_QUERY_KEYS = {
  ALL: ['preferences'] as const,
  VARIANTS: (role: Role | undefined) => ['preferences', 'variants', role] as const,
} as const;

// Runtime settings (admin / SuperMod)
export const RUNTIME_SETTINGS_QUERY_KEYS = {
  ALL: ['runtime-settings'] as const,
} as const;

// Lorcana sets
export const LORCANA_SETS_QUERY_KEYS = {
  ALL: ['lorcana-sets'] as const,
} as const;

// Deck stats query keys
export const DECK_STATS_QUERY_KEYS = {
  ALL: ['deck-stats'] as const,
  DETAIL: (id: string) => ['deck-stats', 'detail', id] as const,
  BATCH: (ids: string[]) => ['deck-stats', 'batch', ...ids.sort()] as const,
  IDS: ['deck-stats', 'ids'] as const,
} as const;

// Global stats query keys
export const GLOBAL_STATS_QUERY_KEYS = {
  ALL: ['global-stats'] as const,
  SET: (setId: string) => ['global-stats', 'set', setId] as const,
  WEEKLY: (weekId: string) => ['global-stats', 'weekly', weekId] as const,
  WEEK_LIST: ['global-stats', 'week-list'] as const,
  AVAILABLE_SETS: ['global-stats', 'available-sets'] as const,
} as const;

// Ranking query keys
export const RANKING_QUERY_KEYS = {
  ALL: ['ranking'] as const,
} as const;

// Wallet / Tix query keys
export const WALLET_QUERY_KEYS = {
  ALL: ['wallet'] as const,
} as const;

// Cosmetics (catalog + inventory + picker)
export const COSMETIC_QUERY_KEYS = {
    ALL: ['cosmetics'] as const,
    PICKER: (slot: string) => ['cosmetics', 'picker', slot] as const,
    CATALOG: (slot: string | undefined) => ['cosmetics', 'catalog', slot ?? 'all'] as const,
} as const;

export const INVENTORY_QUERY_KEYS = {
    ALL: ['inventory'] as const,
    DETAIL: ['inventory', 'detail'] as const,
} as const;

export const SHOP_QUERY_KEYS = {
    ALL: ['shop'] as const,
    ROTATION: ['shop', 'rotation'] as const,
} as const;

// Account / game history query keys
function sortedJoin(arr?: string[]): string {
  return arr?.slice().sort().join(',') ?? '';
}

export const ACCOUNT_QUERY_KEYS = {
  ALL: ['account'] as const,
  GAME_HISTORY_FILTERS: ['account', 'game-history-filters'] as const,
  GAME_HISTORY: (mode: string, filters: GameHistoryFilters = {}) =>
    ['account', 'game-history', mode, sortedJoin(filters.setIds), sortedJoin(filters.matchmakingTypes), sortedJoin(filters.gameFormats), filters.startDate ?? '', filters.endDate ?? ''] as const,
  MATCH_GAMES: (matchId: string) => ['account', 'match-games', matchId] as const,
  GAME_LOG: (gameId: string) => ['account', 'game-log', gameId] as const,
  GAME_STATS: (filters: GameHistoryFilters) =>
    ['account', 'game-stats', sortedJoin(filters.setIds), sortedJoin(filters.matchmakingTypes), sortedJoin(filters.gameFormats), sortedJoin(filters.modes), filters.startDate ?? '', filters.endDate ?? ''] as const,
  MATCH_STATS: (filters: GameHistoryFilters) =>
    ['account', 'match-stats', sortedJoin(filters.setIds), sortedJoin(filters.matchmakingTypes), sortedJoin(filters.gameFormats), filters.startDate ?? '', filters.endDate ?? ''] as const,
} as const;

