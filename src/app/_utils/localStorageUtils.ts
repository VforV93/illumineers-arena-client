import { LocalStoragePreferences, Preferences } from "../_contexts/UserTypes";

/**
 * Loads preferences from localStorage for anonymous users
 * @returns The preferences object or default preferences
 */
export const loadPreferencesFromLocalStorage = (): LocalStoragePreferences => {
    try {
        const preferencesJSON = localStorage.getItem('preferences');
        if (preferencesJSON) {
            const preferences = JSON.parse(preferencesJSON) as LocalStoragePreferences;
            // Ensure sound preferences have defaults if missing
            return {
                sound: {
                    muteAllSound: preferences.sound?.muteAllSound ?? false,
                    muteCardAndButtonClickSound: preferences.sound?.muteCardAndButtonClickSound ?? false,
                    muteYourTurn: preferences.sound?.muteYourTurn ?? false,
                    muteChatSound: preferences.sound?.muteChatSound ?? false,
                    muteOpponentFoundSound: preferences.sound?.muteOpponentFoundSound ?? false,
                    muteWinSound: preferences.sound?.muteWinSound ?? false,
                }
            };
        }
    } catch (error) {
        console.error('Error loading preferences from localStorage:', error);
    }

    // Return default preferences if nothing found or error occurred
    return {
        sound: {
            muteAllSound: false,
            muteCardAndButtonClickSound: false,
            muteYourTurn: false,
            muteChatSound: false,
            muteOpponentFoundSound: false,
            muteWinSound: false,
        }
    };
};


/**
 * Saves preferences to localStorage for anonymous users
 * @param preferences The preferences to save
 */
export const savePreferencesToLocalStorage = (preferences: LocalStoragePreferences): void => {
    try {
        localStorage.setItem('preferences', JSON.stringify(preferences));
    } catch (error) {
        console.error('Error saving preferences to localStorage:', error);
    }
};