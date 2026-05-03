'use client';
import React, { createContext, useContext, useCallback, useMemo, useState } from 'react';
import {
    DefaultPopup,
    BagPopup,
    ChooseModalPopup,
    DiceRollPopup,
    DropdownPopup,
    OrderCardsPopup,
    PilePopup,
    SelectCardsPopup,
    PopupSource, LeaveGamePopup,
} from '../_components/_sharedcomponents/Popup/Popup.types';

export type PopupData =
  | DefaultPopup
  | BagPopup
  | ChooseModalPopup
  | DiceRollPopup
  | SelectCardsPopup
  | PilePopup
  | DropdownPopup
  | LeaveGamePopup
  | OrderCardsPopup;

export type PopupType = PopupData['type'];

export type PopupDataMap = {
    [P in PopupData as P['type']]: Omit<P, 'type'>;
};

/** Tracks modals minimized to the FAB; keyed by popup uuid. */
export type MinimizedPopupsMap = Record<string, true>;

interface PopupContextProps {
    popups: PopupData[];
    minimizedPopups: MinimizedPopupsMap;
    setPopupMinimized: (uuid: string, minimized: boolean) => void;
    openPopup: <T extends PopupType>(type: T, data: PopupDataMap[T]) => void;
    togglePopup: <T extends PopupType>(type: T, data: PopupDataMap[T]) => void;
    closePopup: (uuid: string) => void;
    focusPopup: (uuid: string) => void;
    clearPopups: () => void;
    prunePromptStatePopups: (promptUuid: string) => void;
}

export const PopupContext = createContext<PopupContextProps | undefined>(undefined);

export const PopupProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [popups, setPopups] = useState<PopupData[]>([]);
    const [minimizedPopups, setMinimizedPopups] = useState<MinimizedPopupsMap>({});

    const setPopupMinimized = useCallback((uuid: string, minimized: boolean) => {
        setMinimizedPopups((prev) => {
            if (minimized) {
                if (prev[uuid]) return prev;
                return { ...prev, [uuid]: true };
            }
            if (!prev[uuid]) return prev;
            const next = { ...prev };
            delete next[uuid];
            return next;
        });
    }, []);

    const prunedMinimizedPopups = useMemo(() => {
        const validIds = new Set(popups.map((p) => p.uuid));
        if (!Object.keys(minimizedPopups).some((k) => !validIds.has(k))) {
            return minimizedPopups;
        }
        const next: MinimizedPopupsMap = {};
        for (const k of Object.keys(minimizedPopups)) {
            if (validIds.has(k)) next[k] = true;
        }
        return next;
    }, [popups, minimizedPopups]);

    const openPopup = useCallback(<T extends PopupType>(type: T, data: PopupDataMap[T]) => {
        setPopups((prev) => {
            const existingIndex = prev.findIndex((popup) => popup.uuid === data.uuid);
            if (existingIndex !== -1) {
                // Replace the existing popup instead of skipping since it may have updated data
                const updatedPopups = [...prev];
                updatedPopups[existingIndex] = { type, ...data } as PopupData;
                return updatedPopups;
            }
            return [...prev, { type, ...data } as PopupData];
        });
    }, []);

    const togglePopup = <T extends PopupType>(type: T, data: PopupDataMap[T]) => {
        if (popups.some((popup) => popup.uuid === data.uuid)) closePopup(data.uuid);
        else openPopup(type, data);
    }


    const closePopup = (uuid: string) => {
        setPopups((prev) => prev.filter((popup) => popup.uuid !== uuid));
    };

    const focusPopup = (uuid: string) => {
        if (popups.length <= 1) return;
        if (popups[popups.length - 1].uuid === uuid) return;

        setPopups((prev) => {
            const index = prev.findIndex((popup) => popup.uuid === uuid);
            if (index !== -1) {
                const newPopups = [...prev];

                const [popup] = newPopups.splice(index, 1);
                newPopups.push(popup);
                return newPopups;
            }
            return prev;
        });
    };

    const prunePromptStatePopups = useCallback((promptUuid: string) => {
        setPopups((prev) => prev.filter((popup) => popup.source === PopupSource.User || popup.uuid === promptUuid));
    }, []);

    const clearPopups = useCallback(() => {
        setPopups([]);
        setMinimizedPopups({});
    }, []);

    return (
        <PopupContext.Provider
            value={{
                openPopup,
                closePopup,
                focusPopup,
                togglePopup,
                clearPopups,
                prunePromptStatePopups,
                popups,
                minimizedPopups: prunedMinimizedPopups,
                setPopupMinimized,
            }}
        >
            {children}
        </PopupContext.Provider>
    );
};

export const usePopup = () => {
    const context = useContext(PopupContext);
    if (!context) {
        throw new Error('usePopup must be used within a PopupProvider');
    }
    return context;
};