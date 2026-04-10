import NextAuth from 'next-auth';
import DiscordProvider from 'next-auth/providers/discord';
import GoogleProvider from 'next-auth/providers/google';
import type { JWT } from 'next-auth/jwt';
import jwt from 'jsonwebtoken';

// Make cookie behavior configurable for local prod vs real domain
const domain = process.env.NEXTAUTH_DOMAIN; // e.g. ".illumineers.net" in real prod; leave undefined locally
const nextAuthUrl = process.env.NEXTAUTH_URL || '';
const isHttps = nextAuthUrl.startsWith('https://');

const handler = NextAuth({
    secret: process.env.NEXTAUTH_SECRET,
    providers: [
        DiscordProvider({
            clientId: process.env.DISCORD_CLIENT_ID!,
            clientSecret: process.env.DISCORD_CLIENT_SECRET!,
            authorization: 'https://discord.com/oauth2/authorize?scope=identify+guilds.members.read',
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
    ],
    session: {
        strategy: 'jwt',
        maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    },
    cookies: {
        sessionToken: {
            name: 'next-auth.session-token',
            options: {
                ...(domain ? { domain: domain } : {}),
                httpOnly: true,
                sameSite: 'lax',
                path: '/',
                secure: isHttps
            }
        },
        callbackUrl: {
            name: 'next-auth.callback-url',
            options: {
                ...(domain ? { domain: domain } : {}),
                httpOnly: true,
                sameSite: 'lax',
                path: '/',
                secure: isHttps
            }
        },
        csrfToken: {
            name: 'next-auth.csrf-token',
            options: {
                ...(domain ? { domain: domain } : {}),
                httpOnly: true,
                sameSite: 'lax',
                path: '/',
                secure: isHttps
            }
        },
        state: {
            name: 'next-auth.state',
            options: {
                ...(domain ? { domain: domain } : {}),
                httpOnly: true,
                sameSite: 'lax',
                path: '/',
                secure: isHttps,
                maxAge: 60 * 15 // 15 minutes - OAuth state should be validated quickly
            }
        },
        pkceCodeVerifier: {
            name: 'next-auth.pkce.code_verifier',
            options: {
                ...(domain ? { domain: domain } : {}),
                httpOnly: true,
                sameSite: 'lax',
                path: '/',
                secure: isHttps,
                maxAge: 60 * 15 // 15 minutes
            }
        }
    },
    jwt: {
        // Provide your own encode/decode so NextAuth doesn't encrypt
        async encode({ secret, token }) {
            // token will be the object returned from `jwt` callback
            return jwt.sign(token as object, secret, { algorithm: 'HS256' });
        },
        async decode({ secret, token }) {
            return jwt.verify(token!, secret) as JWT;
        },
    },
    callbacks: {
        async jwt({ token, account, user, trigger, session }) {
            if (trigger === 'update' && session?.userId) {
                token.userId = session.userId;
            }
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
        },
        async session({ session, token }) {
            const rawToken = jwt.sign(token as object, process.env.NEXTAUTH_SECRET!, { algorithm: 'HS256' });
            session.jwtToken = rawToken;
            session.accessToken = token.accessToken;

            session.user = {
                id: token.id as string || null,
                name: token.name || session.user?.name || null,
                email: token.email || session.user?.email || null,
                image: token.picture || session.user?.image || null,
                provider: token.provider as string || 'unknown',
                userId: token.userId ?? null,
            };
            return session;
        },
        async redirect({ url, baseUrl }) {
            // If url is a relative path, make it absolute
            if (url.startsWith('/')) {
                return `${baseUrl}${url}`;
            }
            // If url is on the same origin, allow it
            if (new URL(url).origin === baseUrl) {
                return url;
            }
            // Otherwise, redirect to baseUrl
            return baseUrl;
        },
    },
    pages: {
        signIn: '/auth',
        error: '/auth', // Redirect OAuth errors back to auth page
    },
    debug: process.env.NODE_ENV === 'development', // Enable debug logging in development
});

export { handler as GET, handler as POST };