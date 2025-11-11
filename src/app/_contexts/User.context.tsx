'use client';

import React, {
    createContext,
    useContext,
    ReactNode,
    useEffect,
    useState,
} from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { IUserContextType } from './UserTypes';
import { getUserFromServer } from '@/app/_utils/DeckStorageUtils';

const UserContext = createContext<IUserContextType>({
    user: null,
    login: () => {},
    devLogin: () => {},
    logout: () => {},
    updateUsername: () => {},
    updateWelcomeMessage: () => {},
    updateAvatar: () => {},
});

export const UserProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const { data: session, status, update } = useSession(); // Get session from next-auth
    const [user, setUser] = useState<IUserContextType['user']>(null);
    // const [anonymousUserId, setAnonymousUserId] = useState<string | null>(null);
    const pathname = usePathname();
    const hideLogin = process.env.NEXT_PUBLIC_HIDE_LOGIN === 'HIDE';

    // Register the auth error handler with the API client
    useEffect(() => {
        window.__handleAuthError = logout;
        return () => {
            window.__handleAuthError = undefined;
        };
    }, []);

    useEffect(() => {
        // dev users now handled via /api/dev-login issuing long-lived JWT
        const syncUserWithServer = async () => {
            // Only sync when session is fully authenticated to avoid race during logout
            if (status !== 'authenticated') {
                return;
            }
            // If user is already logged in with the current session, do nothing
            if (session?.user && user?.providerId === session.user.id) {
                return;
            }
            // If user is logged in with session but needs to sync with server
            let needsLogout = false;
            if (session?.user) {
                try {
                    const serverUser = await getUserFromServer();
                    setUser({
                        id: serverUser.id,
                        username: serverUser.username,
                        email: session.user.email || null,
                        provider: session.user.provider || null,
                        providerId: session.user.id || null,
                        showWelcomeMessage: serverUser.showWelcomeMessage,
                        authenticated: true,
                        preferences: serverUser.preferences
                    });
                    update({ userId: serverUser.id });
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                } catch (error: any) {
                    // Check if it's an authentication error (401) from server
                    if (error.message && error.message.includes('Authentication failed')) {
                        console.log('Server returned 401 - token expired, logging out user');
                        needsLogout = true;
                    } else {
                        // Just flag the error, handle anonymous user setting separately
                        console.error('Error syncing user with server:', error);
                        // we need to logout the user when an error with getting the user happens
                        needsLogout = true;
                    }
                }
            }
            if(needsLogout){
                logout();
            }
        };

        // Handle setting anonymous user if needed
        // const setupAnonymousUserIfNeeded = (storedUser: string | null) => {
        //     // Only set anonymous user if no session exists
        //     if (!session?.user && !storedUser) {
        //         let anonymousId = localStorage.getItem('anonymousUserId');
        //         if (!anonymousId) {
        //             anonymousId = uuid();
        //             localStorage.setItem('anonymousUserId', anonymousId);
        //         }
        //         setAnonymousUserId(prevId => (prevId === anonymousId ? prevId : anonymousId));
        //     }
        // };

        // to prevent race conditions
        const initializeUser = async () => {
            await syncUserWithServer();
            // setupAnonymousUserIfNeeded(storedUser);
        };
        if(hideLogin && (session?.user)){
            logout();
        }
        initializeUser();
    }, [session, status, pathname, update, hideLogin, user?.providerId]);

    const login = (provider: 'google' | 'discord', callbackUrl: string = '/') => {
        console.log('User context login called with:', { provider, callbackUrl });
        signIn(provider, {
            callbackUrl: callbackUrl,
        });
        // clearAnonUser();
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
            if(!prevUser) return null;
            return {
                ...prevUser,
                showWelcomeMessage: false
            }
        })
    }

    const updateAvatar = (avatarPath: number) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            const updated = {
                ...prevUser,
                preferences: {
                    ...prevUser.preferences,
                    avatar: avatarPath,
                },
            };
            return updated;
        });
    };

    const devLogin = (devUser: 'Order66' | 'ThisIsTheWay', callbackUrl: string = '/') => {
        const url = `/api/dev-login?user=${encodeURIComponent(devUser)}&callbackUrl=${encodeURIComponent(callbackUrl)}`;
        // Using location to ensure cookie is set by server and navigation occurs
        if (typeof window !== 'undefined') {
            window.location.href = url;
        }
    };
	

    const logout = async () => {
        // Await signOut redirect to avoid repopulating user before cookies clear
        await signOut({ callbackUrl: '/', redirect: true });
    };

    // const clearAnonUser = () => {
    //     localStorage.removeItem('anonymousUserId');
    //     setAnonymousUserId(null);
    // }

    return (
        <UserContext.Provider value={{ user, login, devLogin, logout, updateUsername, updateWelcomeMessage, updateAvatar }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    return useContext(UserContext);
};
