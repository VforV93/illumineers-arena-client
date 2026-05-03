export const MATCHMAKING_ROUTES = ['/quickGame', '/rankedGame'] as const;
export type MatchmakingRoute = (typeof MATCHMAKING_ROUTES)[number];
export const isMatchmakingRoute = (p: string): boolean =>
    (MATCHMAKING_ROUTES as readonly string[]).includes(p);
