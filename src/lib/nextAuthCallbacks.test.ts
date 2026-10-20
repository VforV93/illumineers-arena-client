import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import type { Account, Session, User } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import { jwtCallback, sessionCallback } from './nextAuthCallbacks';

const SECRET = 'test-nextauth-secret';

type JwtParams = Parameters<typeof jwtCallback>[0];
type SessionParams = Parameters<typeof sessionCallback>[0];

function signedInToken(): JWT {
    return {
        id: 'discord_attacker',
        provider: 'discord',
        providerId: 'attacker',
        name: 'Attacker',
        email: 'attacker@example.com',
    };
}

function runJwt(params: Partial<JwtParams>): Promise<JWT> {
    return Promise.resolve(jwtCallback({ token: {}, user: undefined as unknown as User, account: null, ...params } as JwtParams));
}

function runSession(token: JWT): Promise<Session> {
    const session = { user: { id: null, provider: 'unknown' }, expires: '2999-01-01T00:00:00.000Z' } as Session;
    return Promise.resolve(sessionCallback({ session, token } as SessionParams)) as Promise<Session>;
}

describe('NextAuth jwt callback', () => {
    let previousSecret: string | undefined;

    beforeEach(() => {
        previousSecret = process.env.NEXTAUTH_SECRET;
        process.env.NEXTAUTH_SECRET = SECRET;
    });

    afterEach(() => {
        process.env.NEXTAUTH_SECRET = previousSecret;
    });

    it('sets the stable id from the OAuth account at sign-in', async () => {
        const token = await runJwt({
            token: {},
            account: { provider: 'discord', providerAccountId: '123', type: 'oauth', access_token: 'at' } as Account,
            user: { id: '123', name: 'Alice', provider: 'discord' } as User,
        });

        expect(token.id).toBe('discord_123');
        expect(token.providerId).toBe('123');
        expect(token.accessToken).toBe('at');
    });

    it('ignores a client-supplied userId sent through useSession().update()', async () => {
        const token = await runJwt({
            token: signedInToken(),
            trigger: 'update',
            session: { userId: 'discord_victim', id: 'discord_victim' },
        });

        expect(token.userId).toBeUndefined();
        expect(token.id).toBe('discord_attacker');
    });

    it('strips a userId claim carried over from an older (possibly forged) session cookie', async () => {
        const token = await runJwt({ token: { ...signedInToken(), userId: 'discord_victim' } });

        expect(token.userId).toBeUndefined();
        expect(token.id).toBe('discord_attacker');
    });

    it('never puts a forged userId into the session or into the socket jwtToken', async () => {
        const token = await runJwt({
            token: { ...signedInToken(), userId: 'discord_victim' },
            trigger: 'update',
            session: { userId: 'discord_victim' },
        });
        const session = await runSession(token);

        expect(session.user.userId).toBe('discord_attacker');
        expect(session.user.id).toBe('discord_attacker');

        const decoded = jwt.verify(session.jwtToken!, SECRET) as JWT;
        expect(decoded.userId).toBeUndefined();
        expect(decoded.id).toBe('discord_attacker');
    });
});
