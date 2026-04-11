// Single source of truth for NextAuth module augmentation.
// Previously split between here and src/app/_contexts/UserTypes.ts, which made
// the Session/User/JWT shapes drift over time. Keep all NextAuth type
// extensions in this file.

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { NextAuth } from 'next-auth';

declare module 'next-auth' {
    interface Session {
        jwtToken?: string;
        accessToken?: string;
        user: {
            id: string | null;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            provider: string;
            userId?: string | null;
        };
    }

    interface User {
        id: string;
        provider: string;
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        sub?: string;
        id?: string;
        name?: string;
        email?: string;
        picture?: string;
        provider?: string;
        providerId?: string;
        userId?: string;
        accessToken?: string;
    }
}
