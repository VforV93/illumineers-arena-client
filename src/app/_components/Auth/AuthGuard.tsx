'use client';

import React, { useEffect } from 'react';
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


    // Redirect side-effect to avoid navigation during render
    useEffect(() => {
        if (status === 'unauthenticated') {
            if (user?.authenticated && isDev) {
                return;
            }
            if (!pathname.startsWith('/auth')) {
                router.replace('/auth');
            }
        }
    }, [status, pathname, router, user, isDev]);

    // Allow the auth page itself without a session
    if (pathname.startsWith('/auth')) {
        return <>{children}</>;
    }

    if (status === 'loading') {
        return null;
    }

    // Avoid rendering protected content until the app-level user is available
    if (status === 'authenticated' && !user) {
        return null;
    }

    if (status === 'unauthenticated' && !(user?.authenticated && isDev)) {
        return null;
    }

    return <>{children}</>;
};

export default AuthGuard;


