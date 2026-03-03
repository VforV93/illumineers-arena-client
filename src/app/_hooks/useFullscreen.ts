'use client';

import { useCallback, useEffect, useState } from 'react';

export function useFullscreen() {
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const handleChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleChange);
        };
    }, []);

    const enterFullscreen = useCallback(() => {
        if (typeof document === 'undefined') return;
        if (document.fullscreenElement) return;

        const el = document.documentElement;
        if (el.requestFullscreen) {
            el.requestFullscreen().catch(() => {
                // Ignore failures (user denied, not allowed, etc.)
            });
        }
    }, []);

    const exitFullscreen = useCallback(() => {
        if (typeof document === 'undefined') return;
        if (!document.fullscreenElement) return;

        if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {
                // Ignore failures
            });
        }
    }, []);

    const toggleFullscreen = useCallback(() => {
        if (typeof document === 'undefined') return;

        if (document.fullscreenElement) {
            if (document.exitFullscreen) {
                document.exitFullscreen().catch(() => {
                    // Ignore failures
                });
            }
        } else {
            const el = document.documentElement;
            if (el.requestFullscreen) {
                el.requestFullscreen().catch(() => {
                    // Ignore failures
                });
            }
        }
    }, []);

    return { isFullscreen, enterFullscreen, exitFullscreen, toggleFullscreen };
}

