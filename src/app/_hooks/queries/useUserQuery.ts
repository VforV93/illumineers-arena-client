import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSession, signOut } from 'next-auth/react';
import {
    getUserFromServer,
    getUsernameChangeInfoFromServer,
    setAvatarOnServer,
    setCardbackOnServer,
    setUsernameOnServer,
    setWelcomeUpdateMessage,
} from '@/app/_hooks/data/users';
import { IUser, IUserContextType, Preferences } from '@/app/_contexts/UserTypes';
import { USER_QUERY_KEYS } from './queryKeys';
import { Role } from '@/app/_utils/roleUtils';

interface UserData {
    id: string;
    username: string;
    showWelcomeMessage: boolean;
    createdAt?: string;
    preferences: Preferences;
    role: Role;
}

/**
 * Hook to fetch user data from the server
 */
export const useUserQuery = () => {
    const { data: session, status, update } = useSession();
    const [user, setUser] = useState<IUserContextType['user']>(null);

    const query = useQuery<UserData>({
        queryKey: USER_QUERY_KEYS.DETAIL,
        queryFn: async (): Promise<UserData> => {
            const result = await getUserFromServer();
            return result;
        },
        // Run whenever the user is authenticated; we will sync userId into the
        // session once we have data, so we can't depend on it being present yet.
        enabled: status === 'authenticated',
        staleTime: 60 * 1000, // 1 minute - user data doesn't change often
        // Prevent tab-switching from triggering a re-fetch that could cause
        // a spurious error during a mid-game tab switch (e.g. slow/dead backend).
        refetchOnWindowFocus: false,
    });

    useEffect(() => {
        // Only run when authenticated to avoid race conditions during login/logout
        if (status !== 'authenticated') {
            setUser(null);
            return;
        }

        let needsLogout = false;

        if (query.error) {
            const message =
                (query.error as Error).message ||
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                ((query.error as any)?.message ?? '');
            if (message && message.includes('Authentication failed')) {
                console.log(
                    'Server returned 401 - token expired, logging out user (useUserQuery)',
                );
                needsLogout = true;
            } else {
                // Non-auth errors (network timeouts, 5xx, etc.) are transient.
                // Log and do nothing — the next periodic refetch will heal it.
                // Real 401 revocations from other API calls are handled by
                // apiClient.ts via __handleAuthError.
                console.error(
                    'Error fetching user with useUserQuery (will retry on next poll):',
                    query.error,
                );
            }
        }

        // Sync userId into the NextAuth session and local user state when data is available
        if (session?.user && query.data) {
            if (session.user.userId !== query.data.id) {
                update({ userId: query.data.id });
            }

            setUser({
                id: query.data.id,
                username: query.data.username,
                email: session.user.email || null,
                provider: session.user.provider || null,
                showWelcomeMessage: query.data.showWelcomeMessage,
                createdAt: query.data.createdAt,
                authenticated: true,
                preferences: query.data.preferences,
                role: query.data.role,
            });
        }

        if (needsLogout) {
            // Use NextAuth signOut directly here so callers don't need to
            // replicate auth error handling logic.
            signOut({ callbackUrl: '/', redirect: true });
        }
    }, [status, session, query.data, query.error, update]);

    return {
        ...query,
        user,
        setUser,
    };
};

// ----------------------------
// React Query mutations / queries for user updates
// ----------------------------

export const useChangeUsernameMutation = () => {
    return useMutation({
        mutationFn: ({
            username,
        }: {
            username: string;
        }) => setUsernameOnServer(username),
    });
};

export const useChangeAvatarMutation = () => {
    return useMutation({
        mutationFn: ({
            avatar,
        }: {
            avatar: string;
        }) => setAvatarOnServer(avatar),
    });
};

export const useChangeCardbackMutation = () => {
    return useMutation({
        mutationFn: ({
            cardback,
        }: {
            cardback: string;
        }) => setCardbackOnServer(cardback),
    });
};

export const useWelcomeMessageMutation = () => {
    return useMutation({
        mutationFn: () =>
            setWelcomeUpdateMessage(),
    });
};

export const useUsernameChangeInfoQuery = () => {
    return useQuery({
        queryKey: ['username-change-info'],
        queryFn: () => {
            return getUsernameChangeInfoFromServer();
        },
        staleTime: 60 * 1000,
    });
};

