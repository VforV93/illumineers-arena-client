import { useState } from 'react';
import { GamesToWinMode, LorcanaGameFormat } from '@/app/_constants/constants';

export const useMatchSettings = () => {
    const formatOptions = Object.values(LorcanaGameFormat);
    const rawFormat =
        typeof window !== 'undefined'
            ? localStorage.getItem('format') || LorcanaGameFormat.Constructed
            : LorcanaGameFormat.Constructed;
    const savedFormat = formatOptions.includes(rawFormat as LorcanaGameFormat)
        ? (rawFormat as LorcanaGameFormat)
        : LorcanaGameFormat.Constructed;
    const [format, setFormat] = useState<LorcanaGameFormat>(savedFormat);

    const gamesToWinOptions = Object.values(GamesToWinMode);
    const rawGamesToWin =
        (typeof window !== 'undefined'
            ? (localStorage.getItem('gamesToWinMode') as GamesToWinMode)
            : GamesToWinMode.BestOfOne) || GamesToWinMode.BestOfOne;
    const savedGamesToWin = gamesToWinOptions.includes(rawGamesToWin)
        ? rawGamesToWin
        : GamesToWinMode.BestOfOne;
    const [gamesToWinMode, setGamesToWinMode] =
        useState<GamesToWinMode>(savedGamesToWin);

    const setFormatAndPersist = (nextFormat: LorcanaGameFormat) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('format', nextFormat);
        }
        setFormat(nextFormat);
    };

    const setGamesToWinModeAndPersist = (nextMode: GamesToWinMode) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('gamesToWinMode', nextMode);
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

