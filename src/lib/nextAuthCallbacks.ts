import type { CallbacksOptions } from 'next-auth';
import jwt from 'jsonwebtoken';

/**
 * NextAuth `jwt` callback.
 *
 * Identity claims (`id`, `provider`, `providerId`, ...) are written ONLY at sign-in, from the
 * OAuth `account` / `user` NextAuth hands us. `trigger === 'update'` is deliberately ignored:
 * `useSession().update(data)` is callable from any browser, so copying anything from its
 * payload into the token would let a signed-in user forge claims the game server relies on.
 */
export const jwtCallback: CallbacksOptions['jwt'] = async ({ token, account, user }) => {
    // Older sessions carried a client-settable `userId` claim. Drop it so a forged value
    // cannot survive in a refreshed cookie; `session.user.userId` is derived from `id` below.
    delete token.userId;

    if (account) {
        token.id = `${account.provider}_${user?.id}`;  // Add the properly formatted ID
        token.provider = account.provider;
        token.providerId = user?.id;  // Keep the original provider ID
        token.sub = user?.id || token.sub;
        token.name = user?.name || token.name;
        token.email = user?.email || token.email;
        token.picture = user?.image || token.picture;
        // Only the Discord path downstream (guild-member / role sync) needs
        // an OAuth access token. Google access tokens are short-lived, not
        // refreshed, and we have no use for them — so we keep them OUT of
        // the JWT cookie entirely. `isDiscordSession` already guards reads,
        // but gating at the write site removes the cookie-size / surprise risk.
        if (account.provider === 'discord') {
            token.accessToken = account.access_token;
        }
    }
    return token;
};

/**
 * NextAuth `session` callback. `user.userId` is the game-server profile id, which is the
 * token's stable `id` claim (`<provider>_<providerId>`), never a client-supplied value.
 */
export const sessionCallback: CallbacksOptions['session'] = async ({ session, token }) => {
    const rawToken = jwt.sign(token as object, process.env.NEXTAUTH_SECRET!, { algorithm: 'HS256' });
    session.jwtToken = rawToken;
    session.accessToken = token.accessToken;

    session.user = {
        id: token.id as string || null,
        name: token.name || session.user?.name || null,
        email: token.email || session.user?.email || null,
        image: token.picture || session.user?.image || null,
        provider: token.provider as string || 'unknown',
        userId: token.id ?? null,
    };
    return session;
};
