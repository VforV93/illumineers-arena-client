'use client';

import React, {
    createContext,
    useContext,
    ReactNode,
    useEffect,
} from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { IUserContextType, type DiceCustomization } from './UserTypes';
import { useUserQuery } from '@/app/_hooks/queries';

const UserContext = createContext<IUserContextType>({
    user: null,
    login: () => {},
    devLogin: () => {},
    logout: () => {},
    updateUsername: () => {},
    updateWelcomeMessage: () => {},
    updateAvatar: () => {},
    updateCardback: () => {},
    updateDice: () => {},
    updateBackground: () => {},
});

export const UserProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const { data: session, status } = useSession(); // Get session from next-auth
    const { user, setUser } = useUserQuery();
    // const [anonymousUserId, setAnonymousUserId] = useState<string | null>(null);
    const pathname = usePathname();

    // Register the auth error handler with the API client
    useEffect(() => {
        window.__handleAuthError = logout;
        return () => {
            window.__handleAuthError = undefined;
        };
    }, []);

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
            if(!prevUser) return null;
            return {
                ...prevUser,
                showWelcomeMessage: false
            }
        })
    }

    const updateAvatar = (avatarPath: string) => {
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

    const updateCardback = (cardbackPath: string) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            const updated = {
                ...prevUser,
                preferences: {
                    ...prevUser.preferences,
                    cardback: cardbackPath,
                },
            };
            return updated;
        });
    };

    const updateDice = (diceCustomization: DiceCustomization) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            return {
                ...prevUser,
                preferences: {
                    ...prevUser.preferences,
                    dice: diceCustomization,
                },
            };
        });
    };

    const updateBackground = (backgroundId: string) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            return {
                ...prevUser,
                preferences: {
                    ...prevUser.preferences,
                    background: backgroundId,
                },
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
	

    const logout = async () => {
        // Await signOut redirect to avoid repopulating user before cookies clear
        await signOut({ callbackUrl: '/', redirect: true });
    };

    return (
        <UserContext.Provider value={{ user, login, devLogin, logout, updateUsername, updateWelcomeMessage, updateAvatar, updateCardback, updateDice, updateBackground }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    return useContext(UserContext);
};
