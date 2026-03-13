'use client';

import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';
import { useUserQuery } from '@/app/_hooks/queries';

interface AuthGuardProps {
    children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
    const { status } = useSession();
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useUser();
    const { isLoading: isUserLoading } = useUserQuery();
    const isDev = process.env.NODE_ENV === 'development';

    const loadingSpinner = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center w-screen h-screen">
            <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
        </div>
    );

    // Paths that don't require authentication
    const isPublicPath = pathname?.startsWith('/auth') || pathname?.startsWith('/News');

    // Redirect side-effect to avoid navigation during render
    useEffect(() => {
        if (status === 'unauthenticated') {
            if (user?.authenticated && isDev) {
                return;
            }
            if (!isPublicPath) {
                // Preserve the current path as callbackUrl
                const currentPath = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
                router.replace(`/auth?callbackUrl=${encodeURIComponent(currentPath)}`);
            }
        }
    }, [status, pathname, router, user, isDev, searchParams, isPublicPath]);

    // Allow public pages without a session
    if (isPublicPath) {
        return <>{children}</>;
    }

    // Show loading spinner while checking authentication status
    if (status === 'loading') {
        return loadingSpinner;
    }

    // Show loading spinner while fetching user data after authentication
    if (status === 'authenticated' && !user && isUserLoading) {
        return loadingSpinner;
    }

    // Avoid rendering protected content until the app-level user is available
    if (status === 'authenticated' && !user) {
        return loadingSpinner;
    }

    if (status === 'unauthenticated' && !(user?.authenticated && isDev)) {
        return null;
    }

    return <>{children}</>;
};

export default AuthGuard;


