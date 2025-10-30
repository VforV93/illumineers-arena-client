import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

function getDomainOptions() {
    const domain = process.env.NEXTAUTH_DOMAIN;
    const nextAuthUrl = process.env.NEXTAUTH_URL || '';
    const isHttps = nextAuthUrl.startsWith('https://');
    return { domain, isHttps };
}

function buildTokenPayload(user: 'Order66' | 'ThisIsTheWay') {
    if (user === 'Order66') {
        return {
            id: 'dev_exe66',
            provider: 'dev',
            providerId: 'exe66',
            name: 'Order66',
            email: 'order66@dev.local',
            picture: null,
        };
    }
    return {
        id: 'dev_th3w4y',
        provider: 'dev',
        providerId: 'th3w4y',
        name: 'ThisIsTheWay',
        email: 'thisistheway@dev.local',
        picture: null,
    };
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const user = searchParams.get('user');
        const callbackUrl = searchParams.get('callbackUrl') || '/';

        if (process.env.NODE_ENV !== 'development') {
            return NextResponse.json({ error: 'Dev login is not allowed in production mode' }, { status: 403 });
        }

        const secret = process.env.NEXTAUTH_SECRET;
        if (!secret) {
            return NextResponse.json({ error: 'NEXTAUTH_SECRET not configured' }, { status: 500 });
        }
        if (!user || (user !== 'Order66' && user !== 'ThisIsTheWay')) {
            return NextResponse.json({ error: 'Invalid dev user' }, { status: 400 });
        }

        const payload = buildTokenPayload(user);

        // exp at year 2999-01-01T00:00:00Z
        const expDate = new Date('2999-01-01T00:00:00Z');
        const expSeconds = Math.floor(expDate.getTime() / 1000);

        const token = jwt.sign(
            { ...payload, exp: expSeconds },
            secret,
            { algorithm: 'HS256' }
        );

        const response = NextResponse.redirect(new URL(callbackUrl, request.url));
        const { domain, isHttps } = getDomainOptions();
        response.cookies.set('next-auth.session-token', token, {
            ...(domain ? { domain } : {}),
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: isHttps,
            expires: expDate,
        });

        return response;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
        return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
    }
}
