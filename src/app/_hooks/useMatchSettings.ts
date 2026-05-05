import { useState } from 'react';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';

/** Quick match, create/bot games, etc. — original keys preserved for backward compatibility */
export const MATCH_SETTINGS_FORMAT_KEY_CASUAL = 'format';
export const MATCH_SETTINGS_GAMES_TO_WIN_KEY_CASUAL = 'gamesToWinMode';
export const MATCH_SETTINGS_FORMAT_KEY_RANKED = 'format_ranked';
export const MATCH_SETTINGS_GAMES_TO_WIN_KEY_RANKED = 'gamesToWinMode_ranked';

export type MatchSettingsScope = 'casual' | 'ranked';

function getFormatStorageKey(scope: MatchSettingsScope): string {
    return scope === 'ranked' ? MATCH_SETTINGS_FORMAT_KEY_RANKED : MATCH_SETTINGS_FORMAT_KEY_CASUAL;
}

function getGamesToWinStorageKey(scope: MatchSettingsScope): string {
    return scope === 'ranked'
        ? MATCH_SETTINGS_GAMES_TO_WIN_KEY_RANKED
        : MATCH_SETTINGS_GAMES_TO_WIN_KEY_CASUAL;
}

function readStoredFormat(scope: MatchSettingsScope): LorcanaGameFormat {
    const formatOptions = Object.values(LorcanaGameFormat);
    if (typeof window === 'undefined') {
        return LorcanaGameFormat.Core;
    }
    const key = getFormatStorageKey(scope);
    let raw =
        localStorage.getItem(key) ||
        (scope === 'ranked' ? localStorage.getItem(MATCH_SETTINGS_FORMAT_KEY_CASUAL) : null) ||
        LorcanaGameFormat.Core;
    if (raw === 'constructed') {
        localStorage.setItem(MATCH_SETTINGS_FORMAT_KEY_CASUAL, LorcanaGameFormat.Core);
        raw = LorcanaGameFormat.Core;
    }
    return formatOptions.includes(raw as LorcanaGameFormat)
        ? (raw as LorcanaGameFormat)
        : LorcanaGameFormat.Core;
}

function readStoredGamesToWin(scope: MatchSettingsScope): GamesToWinMode {
    const gamesToWinOptions = Object.values(GamesToWinMode);
    if (typeof window === 'undefined') {
        return GamesToWinMode.BestOfOne;
    }
    const key = getGamesToWinStorageKey(scope);
    const raw =
        (localStorage.getItem(key) ||
            (scope === 'ranked' ? localStorage.getItem(MATCH_SETTINGS_GAMES_TO_WIN_KEY_CASUAL) : null) ||
            GamesToWinMode.BestOfOne) as GamesToWinMode;
    return gamesToWinOptions.includes(raw) ? raw : GamesToWinMode.BestOfOne;
}

export const useMatchSettings = (scope: MatchSettingsScope = 'casual') => {
    const formatOptions = Object.values(LorcanaGameFormat);
    const savedFormat = readStoredFormat(scope);
    const [format, setFormat] = useState<LorcanaGameFormat>(savedFormat);

    const gamesToWinOptions = Object.values(GamesToWinMode);
    const savedGamesToWin = readStoredGamesToWin(scope);
    const [gamesToWinMode, setGamesToWinMode] =
        useState<GamesToWinMode>(savedGamesToWin);

    const formatKey = getFormatStorageKey(scope);
    const gamesToWinKey = getGamesToWinStorageKey(scope);

    const setFormatAndPersist = (nextFormat: LorcanaGameFormat) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(formatKey, nextFormat);
        }
        setFormat(nextFormat);
    };

    const setGamesToWinModeAndPersist = (nextMode: GamesToWinMode) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(gamesToWinKey, nextMode);
        }
        setGamesToWinMode(nextMode);
    };

    return {
        format,
        gamesToWinMode,
        setFormatAndPersist,
        setGamesToWinModeAndPersist,
        formatOptions,
        gamesToWinOptions,
    };
};

