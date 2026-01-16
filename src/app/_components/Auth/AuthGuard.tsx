'use client';

import React, { useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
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
        <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            width: '100vw', 
            height: '100vh',
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 9999
        }}>
            <CircularProgress sx={{ color: 'white' }} />
        </Box>
    );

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


