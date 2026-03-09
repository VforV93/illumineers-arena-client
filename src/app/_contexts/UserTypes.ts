import { Role } from "../_utils/roleUtils";

export interface IUser {
    id?: string;
    username?: string;
    email: string | null;
    // provider: string | null;
    // providerId: string | null;
    showWelcomeMessage?: boolean;
    createdAt?: string; // ISO date string
    authenticated: boolean;
    preferences: Preferences;
    role: Role;
}

export interface ISoundPreferences {
    muteAllSound?: boolean;
    muteCardAndButtonClickSound?: boolean;
    muteYourTurn?: boolean;
    muteChatSound?: boolean;
    muteOpponentFoundSound?: boolean;
    muteWinSound?: boolean;
}

export interface Preferences {
    cardback?: string;
    avatar: string;
}

export interface LocalStoragePreferences {
    sound?: ISoundPreferences;
}

export interface IUserContextType {
    user: IUser | null;
    // anonymousUserId: string | null;
    login: (provider: 'google' | 'discord', callbackUrl?: string) => void;
    devLogin: (user: 'Order66' | 'ThisIsTheWay', callbackUrl?: string) => void;
    logout: () => void;
    updateUsername: (username: string) => void
    updateWelcomeMessage: () => void
    updateAvatar: (avatarPath: string) => void
    updateCardback: (cardbackPath: string) => void
}

// Extend Next-auth types
declare module 'next-auth' {
    interface User {
        id: string;
        provider: string;
    }

    interface Session {
        jwtToken?: string;
        user: {
            id: string | null;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            provider: string;
            userId?: string | null;
        };
    }
}

declare module 'next-auth/jwt'{
    interface JWT {
        id?: string;
        name?: string;
        email?: string;
        picture?: string;
        provider?: string;
        providerId?: string;
        userId?: string;
    }
}