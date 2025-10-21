'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';

interface AuthGuardProps {
    children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
    const { status } = useSession();
    const pathname = usePathname();
    const router = useRouter();
    const { user } = useUser();
    const isDev = process.env.NODE_ENV === 'development';


    // Allow the auth page itself without a session
    if (pathname.startsWith('/auth')) {
        return <>{children}</>;
    }

    if (status === 'loading') {
        return null;
    }

    if (status === 'unauthenticated') {
        // Allow dev user authenticated via UserContext (fake login)
        if (user?.authenticated && isDev) {
            return <>{children}</>;
        }
        router.replace('/auth');
        return null;
    }

    return <>{children}</>;
};

export default AuthGuard;


