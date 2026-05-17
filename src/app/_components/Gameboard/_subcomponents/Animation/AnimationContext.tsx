'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { AnimationQueue } from './AnimationQueue';
import { AnimationTaskFactory } from './AnimationTaskFactory';
import { SnapshotProcessor } from './SnapshotProcessor';
import { useGame } from '@/app/_contexts/Game.context';
import { useUser } from '@/app/_contexts/User.context';
import { clearRegistry } from './cardFlipRegistry';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';
import { DEFAULT_CARDBACK_STORAGE_KEY } from '@/app/_constants/defaultCardback';

interface AnimationContextValue {
    queue: AnimationQueue;
}

const AnimationContext = createContext<AnimationContextValue | null>(null);

export function AnimationProvider({ children }: { children: React.ReactNode }) {
    const { gameState, connectedPlayer } = useGame();
    const { user } = useUser();

    // Derive the cardback URL for ghost animations
    const cardbackUrl = useMemo(() => {
        const key = user?.preferences?.cardback ?? DEFAULT_CARDBACK_STORAGE_KEY;
        return `${CDN_ENDPOINT_CATALOG}/${key}`;
    }, [user?.preferences?.cardback]);

    // Stable queue — created once per mount (useMemo is valid to read during render)
    const queue = useMemo(() => new AnimationQueue(), []);

    // Factory is recreated when connectedPlayer or cardbackUrl changes
    const factoryRef = useRef<AnimationTaskFactory>(
        new AnimationTaskFactory({ connectedPlayer, cardbackUrl }),
    );
    useEffect(() => {
        factoryRef.current = new AnimationTaskFactory({ connectedPlayer, cardbackUrl });
    }, [connectedPlayer, cardbackUrl]);

    // Processor is lazily initialised outside render — null initial value avoids
    // reading factoryRef.current during render, which ESLint's react-hooks/refs rule flags.
    const processorRef = useRef<SnapshotProcessor | null>(null);

    // Keep processor in sync when factory or queue changes
    useEffect(() => {
        processorRef.current = new SnapshotProcessor(queue, factoryRef.current);
    }, [connectedPlayer, cardbackUrl, queue]);

    const lastGameIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!gameState) return;

        // If the game ID changed (new game started), reset dedup state
        const currentGameId: string | undefined = gameState.id;
        if (currentGameId && currentGameId !== lastGameIdRef.current) {
            lastGameIdRef.current = currentGameId;
            processorRef.current?.reset();
            queue.skipAll();
            clearRegistry();
        }

        const rafId = requestAnimationFrame(() => {
            processorRef.current?.process(gameState);
        });
        return () => cancelAnimationFrame(rafId);
    }, [gameState, queue]);

    const value: AnimationContextValue = useMemo(() => ({ queue }), [queue]);

    return (
        <AnimationContext.Provider value={value}>
            {children}
            {/* Overlay portal for ghost animations — sits above the board, below MUI modals */}
            <div
                id="anim-overlay"
                style={{
                    position: 'fixed',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 9998,
                    overflow: 'hidden',
                }}
            />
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
