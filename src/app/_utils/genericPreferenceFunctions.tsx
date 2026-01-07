import { Preferences, IUser, LocalStoragePreferences } from '@/app/_contexts/UserTypes';
import {
    loadPreferencesFromLocalStorage,
    savePreferencesToLocalStorage,
} from '@/app/_utils/localStorageUtils';

/**
 * Generic function to save preferences based on user authentication status
 * @param user The current user (authenticated or null for anonymous)
 * @param partialPreferences The preferences to save/update
 * @param updateUserPreferences Function to update the user context
 * @returns Promise<{success: boolean, updatedPreferences: IPreferences}>
 */
// TODO Expand this to make it more generalized later on
export const savePreferencesGeneric = (
    partialPreferences: Partial<LocalStoragePreferences>): { updatedPreferences: LocalStoragePreferences } => {
    const currentLocalPreferences = loadPreferencesFromLocalStorage();

    const updatedPreferences = {
        ...currentLocalPreferences,
        ...partialPreferences,
    };
    savePreferencesToLocalStorage(updatedPreferences);

    return { updatedPreferences: updatedPreferences };
};