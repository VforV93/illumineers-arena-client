'use client';

import React, { useEffect, useState } from 'react';
import { AppButton } from '../ui/AppButton/AppButton';
import { useDeviceInfo } from '../../_hooks/useDeviceInfo';

const AddToHomeBanner: React.FC = () => {
    const { isReady, isMobile, platform, shouldShowAddToHome } = useDeviceInfo();
    const [isDismissed, setIsDismissed] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any | null>(null);
    const [hasInstallPrompt, setHasInstallPrompt] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handler = (event: any) => {
            // Prevent the mini-infobar from appearing on mobile
            event.preventDefault();
            setDeferredPrompt(event);
            setHasInstallPrompt(true);
        };

        window.addEventListener('beforeinstallprompt', handler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
        };
    }, []);

    if (!isReady || !isMobile || !shouldShowAddToHome || isDismissed) {
        return null;
    }

    const handleDismiss = () => {
        setIsDismissed(true);
    };

    const handleInstallClick = async () => {
        if (!deferredPrompt) {
            return;
        }

        deferredPrompt.prompt();

        try {
            const result = await deferredPrompt.userChoice;
            if (result && result.outcome === 'accepted') {
                setIsDismissed(true);
            }
        } catch {
            // ignore
        } finally {
            setDeferredPrompt(null);
            setHasInstallPrompt(false);
        }
    };

    const isIOS = platform === 'ios';
    const isAndroid = platform === 'android';
    const showInstallButton = hasInstallPrompt;

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto mb-4 flex max-w-xl items-start gap-3 rounded-xl border border-white/10 bg-black/85 px-4 py-3 text-sm text-white shadow-xl backdrop-blur-md">
            <div className="flex-1 space-y-1">
                <p className="font-semibold">
                    Save Illumineers Arena to your home screen
                </p>
                {isIOS && (
                    <p className="text-xs text-gray-200">
                        On iOS Safari, tap the <span className="font-semibold">Share</span> icon, then choose{' '}
                        <span className="font-semibold">&quot;Add to Home Screen&quot;</span> to use it like a native app.
                    </p>
                )}
                {isAndroid && (
                    <p className="text-xs text-gray-200">
                        On Android, open the browser menu (<span className="font-semibold">⋮</span>) and tap{' '}
                        <span className="font-semibold">&quot;Install app&quot;</span> or{' '}
                        <span className="font-semibold">&quot;Add to Home screen&quot;</span>.
                    </p>
                )}
                {!isIOS && !isAndroid && (
                    <p className="text-xs text-gray-200">
                        Add this site to your home screen from your browser menu to open it like a native app.
                    </p>
                )}
            </div>
            <div className="flex flex-col items-end gap-2">
                {showInstallButton && (
                    <AppButton
                        variant="primary"
                        onClick={handleInstallClick}
                        className="h-8 px-3 py-1 text-xs"
                    >
                        Install app
                    </AppButton>
                )}
                <AppButton
                    variant="ghost"
                    size="icon"
                    aria-label="Dismiss add to home screen suggestion"
                    onClick={handleDismiss}
                    className="h-7 w-7 rounded-full p-0 text-xs"
                >
                    ✕
                </AppButton>
            </div>
        </div>
    );
};

export default AddToHomeBanner;

