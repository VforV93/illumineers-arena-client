'use client';

import React, { createContext, useContext, useCallback, useState } from 'react';

interface DragArrowContextValue {
    targetRect: DOMRect | null;
    setTargetRect: (rect: DOMRect | null) => void;
}

export const DragArrowContext = createContext<DragArrowContextValue | undefined>(undefined);

export const DragArrowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [targetRect, setTargetRectState] = useState<DOMRect | null>(null);

    const setTargetRect = useCallback((rect: DOMRect | null) => {
        setTargetRectState(rect);
    }, []);

    return (
        <DragArrowContext.Provider value={{ targetRect, setTargetRect }}>
            {children}
        </DragArrowContext.Provider>
    );
};

export const useDragArrow = () => {
    const context = useContext(DragArrowContext);
    if (!context) {
        throw new Error('useDragArrow must be used within a DragArrowProvider');
    }
    return context;
};
