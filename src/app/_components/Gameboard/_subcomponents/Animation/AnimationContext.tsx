'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';
import { AnimationQueue } from './AnimationQueue';
import { SnapshotProcessor } from './SnapshotProcessor';
import { useGame } from '@/app/_contexts/Game.context';

interface AnimationContextValue {
    queue: AnimationQueue;
}

const AnimationContext = createContext<AnimationContextValue | null>(null);

export function AnimationProvider({ children }: { children: React.ReactNode }) {
    // Stable instances — created once per mount
    const queueRef = useRef<AnimationQueue>(new AnimationQueue());
    const processorRef = useRef<SnapshotProcessor>(
        new SnapshotProcessor(queueRef.current),
    );

    const { gameState } = useGame();
    const lastGameIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!gameState) return;

        // If the game ID changed (new game started), reset dedup state
        const currentGameId: string | undefined = gameState.id;
        if (currentGameId && currentGameId !== lastGameIdRef.current) {
            lastGameIdRef.current = currentGameId;
            processorRef.current.reset();
            queueRef.current.skipAll();
        }

        processorRef.current.process(gameState);
    }, [gameState]);

    const value: AnimationContextValue = {
        queue: queueRef.current,
    };

    return (
        <AnimationContext.Provider value={value}>
            {children}
        </AnimationContext.Provider>
    );
}

export function useAnimationQueue(): AnimationQueue {
    const ctx = useContext(AnimationContext);
    if (!ctx) {
        throw new Error('useAnimationQueue must be used inside AnimationProvider');
    }
    return ctx.queue;
}
