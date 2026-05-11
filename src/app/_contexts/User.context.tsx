'use client';

import React, {
    createContext,
    useCallback,
    useContext,
    ReactNode,
    useEffect,
} from 'react';
import { signIn, signOut } from 'next-auth/react';
import { IUserContextType } from './UserTypes';
import { useUserQuery } from '@/app/_hooks/queries';

const UserContext = createContext<IUserContextType>({
    user: null,
    login: () => {},
    devLogin: () => {},
    logout: () => {},
    updateUsername: () => {},
    updateWelcomeMessage: () => {},
});

export const UserProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const { user, setUser } = useUserQuery();

    const login = (provider: 'google' | 'discord', callbackUrl: string = '/') => {
        console.log('User context login called with:', { provider, callbackUrl });
        signIn(provider, {
            callbackUrl: callbackUrl,
        });
    };

    // dev user is set via NextAuth session after hitting /api/dev-login

    const updateUsername = (newUsername: string) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            return {
                ...prevUser,
                username: newUsername,
            };
        });
    };

    const updateWelcomeMessage = () => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            return {
                ...prevUser,
                showWelcomeMessage: false,
            };
        });
    };

    const devLogin = (devUser: 'Order66' | 'ThisIsTheWay', callbackUrl: string = '/') => {
        const url = `/api/dev-login?user=${encodeURIComponent(devUser)}&callbackUrl=${encodeURIComponent(callbackUrl)}`;
        // Using location to ensure cookie is set by server and navigation occurs
        if (typeof window !== 'undefined') {
            window.location.href = url;
        }
    };

    const logout = useCallback(async () => {
        // Await signOut redirect to avoid repopulating user before cookies clear
        await signOut({ callbackUrl: '/', redirect: true });
    }, []);

    // Register the auth error handler with the API client
    useEffect(() => {
        window.__handleAuthError = logout;
        return () => {
            window.__handleAuthError = undefined;
        };
    }, [logout]);

    return (
        <UserContext.Provider
            value={{
                user,
                login,
                devLogin,
                logout,
                updateUsername,
                updateWelcomeMessage,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    return useContext(UserContext);
};
