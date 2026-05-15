import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type Dispatch,
    type SetStateAction,
} from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSession, signOut } from 'next-auth/react';
import {
    getUserFromServer,
    getUsernameChangeInfoFromServer,
    setUsernameOnServer,
    setWelcomeUpdateMessage,
} from '@/app/_hooks/data/users';
import { IUserContextType, Preferences } from '@/app/_contexts/UserTypes';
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
    /** Local full user while optimistically ahead of the last React Query payload */
    const [localOverride, setLocalOverride] =
        useState<IUserContextType['user']>(null);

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

    const serverUser = useMemo((): IUserContextType['user'] => {
        if (status !== 'authenticated' || !session?.user || !query.data) {
            return null;
        }
        return {
            id: query.data.id,
            username: query.data.username,
            email: session.user.email || null,
            provider: session.user.provider || null,
            showWelcomeMessage: query.data.showWelcomeMessage,
            createdAt: query.data.createdAt,
            authenticated: true,
            preferences: query.data.preferences,
            role: query.data.role,
        };
    }, [status, session?.user, query.data]);

    const prevQueryDataRef = useRef(query.data);

    // Drop optimistic user when the React Query payload changes; defer setState
    // (see DiceRollPopup). Ref + effect avoids "refs during render" and
    // redundant clears when deps are unchanged by reference.
    useEffect(() => {
        if (prevQueryDataRef.current === query.data) {
            return;
        }
        prevQueryDataRef.current = query.data;
        const t = setTimeout(() => {
            setLocalOverride(null);
        }, 0);
        return () => clearTimeout(t);
    }, [query.data]);

    useEffect(() => {
        if (status === 'authenticated') {
            return;
        }
        const t = setTimeout(() => {
            setLocalOverride(null);
        }, 0);
        return () => clearTimeout(t);
    }, [status]);

    const user = useMemo((): IUserContextType['user'] => {
        if (status !== 'authenticated') {
            return null;
        }
        return localOverride ?? serverUser;
    }, [status, localOverride, serverUser]);

    const setUser: Dispatch<SetStateAction<IUserContextType['user']>> =
        useCallback(
            (updateFn) => {
                setLocalOverride((prevOverride) => {
                    const base = prevOverride ?? serverUser;
                    return typeof updateFn === 'function'
                        ? updateFn(base)
                        : updateFn;
                });
            },
            [serverUser],
        );

    useEffect(() => {
        if (status !== 'authenticated') {
            return;
        }

        let needsLogout = false;

        if (query.error) {
            const message =
                (query.error as Error).message ||
                ((query.error as { message?: string })?.message ?? '');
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

        if (session?.user && query.data && session.user.userId !== query.data.id) {
            update({ userId: query.data.id });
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

