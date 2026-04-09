import type { Session } from 'next-auth';

/**
 * Session type for authenticated users. After the NextAuth session callback runs,
 * jwtToken is always set when the user is authenticated.
 * Use this type (or the type guard below) in code paths that already verified session + jwtToken.
 */
export type AuthenticatedSession = Session & { jwtToken: string };

/**
 * Session type for users authenticated with Discord. accessToken is set in the
 * session callback from the JWT (populated at Discord login).
 * Use this in routes that need the Discord access token (e.g. guild-member API).
 */
export type DiscordSession = Session & { jwtToken: string; accessToken: string };

/**
 * Type guard: narrows Session | null to AuthenticatedSession when jwtToken is present.
 */
export function isAuthenticatedSession(session: Session | null): session is AuthenticatedSession {
    return !!session?.jwtToken;
}

/**
 * Type guard: narrows Session | null to DiscordSession when provider is discord and accessToken is present.
 */
export function isDiscordSession(session: Session | null): session is DiscordSession {
    return !!session?.accessToken && session?.user?.provider === 'discord';
}

/**
 * Type guard: checks if the session belongs to a Google-authenticated user.
 */
export function isGoogleSession(session: Session | null): session is AuthenticatedSession {
    return isAuthenticatedSession(session) && session?.user?.provider === 'google';
}
