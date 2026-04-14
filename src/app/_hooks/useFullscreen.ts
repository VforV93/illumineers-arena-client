'use client';

import { useCallback, useEffect, useState } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = any;

function getFullscreenElement(): Element | null {
    const doc = document as AnyDoc;
    return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function requestFullscreen(el: Element): Promise<void> {
    const anyEl = el as AnyDoc;
    if (anyEl.requestFullscreen) return anyEl.requestFullscreen();
    if (anyEl.webkitRequestFullscreen) return anyEl.webkitRequestFullscreen();
    return Promise.reject(new Error('Fullscreen not supported'));
}

function exitFullscreen(): Promise<void> {
    const doc = document as AnyDoc;
    if (doc.exitFullscreen) return doc.exitFullscreen();
    if (doc.webkitExitFullscreen) return doc.webkitExitFullscreen();
    return Promise.reject(new Error('Fullscreen not supported'));
}

export function useFullscreen() {
    const [isFullscreen, setIsFullscreen] = useState(false);

    /**
     * True when the browser supports any fullscreen API (standard or webkit-prefixed).
     * iOS Safari/Chrome returns false — they do not support fullscreen for HTML elements.
     */
    const isSupported =
        typeof document !== 'undefined' &&
        (typeof (document.documentElement as AnyDoc).requestFullscreen === 'function' ||
            typeof (document.documentElement as AnyDoc).webkitRequestFullscreen === 'function');

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const handleChange = () => {
            setIsFullscreen(!!getFullscreenElement());
        };

        document.addEventListener('fullscreenchange', handleChange);
        document.addEventListener('webkitfullscreenchange', handleChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleChange);
            document.removeEventListener('webkitfullscreenchange', handleChange);
        };
    }, []);

    const enterFullscreen = useCallback(() => {
        if (typeof document === 'undefined' || !isSupported) return;
        if (getFullscreenElement()) return;
        requestFullscreen(document.documentElement).catch(() => {});
    }, [isSupported]);

    const exitFullscreenCb = useCallback(() => {
        if (typeof document === 'undefined' || !isSupported) return;
        if (!getFullscreenElement()) return;
        exitFullscreen().catch(() => {});
    }, [isSupported]);

    const toggleFullscreen = useCallback(() => {
        if (typeof document === 'undefined' || !isSupported) return;
        if (getFullscreenElement()) {
            exitFullscreen().catch(() => {});
        } else {
            requestFullscreen(document.documentElement).catch(() => {});
        }
    }, [isSupported]);

    return { isFullscreen, isSupported, enterFullscreen, exitFullscreen: exitFullscreenCb, toggleFullscreen };
}
