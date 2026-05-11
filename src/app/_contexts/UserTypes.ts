import { Role } from "../_utils/roleUtils";
import type { DiceCustomization } from "@/app/_constants/diceCustomization";

export type { DiceCustomization };

export interface IUser {
    id?: string;
    username?: string;
    email: string | null;
    provider: string | null;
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
    background?: string;
    avatar: string;
    dice?: DiceCustomization;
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
    updateDice: (dice: DiceCustomization) => void
    updateBackground: (backgroundId: string) => void
}

// NextAuth module augmentation lives in src/next-auth.d.ts. Do not declare
// Session / User / JWT extensions here — TypeScript merges declarations
// across files and the two locations drifted in the past.