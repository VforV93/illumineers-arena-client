'use client';

import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';

interface AuthGuardProps {
    children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
    const { status } = useSession();
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useUser();
    const isDev = process.env.NODE_ENV === 'development';


    // Redirect side-effect to avoid navigation during render
    useEffect(() => {
        if (status === 'unauthenticated') {
            if (user?.authenticated && isDev) {
                return;
            }
            if (!pathname.startsWith('/auth')) {
                // Preserve the current path as callbackUrl
                const currentPath = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
                router.replace(`/auth?callbackUrl=${encodeURIComponent(currentPath)}`);
            }
        }
    }, [status, pathname, router, user, isDev, searchParams]);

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


