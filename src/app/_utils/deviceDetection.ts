export type DevicePlatform = 'ios' | 'android' | 'other';

export interface DeviceInfo {
    isMobile: boolean;
    platform: DevicePlatform;
}

const detectPlatformFromUserAgent = (userAgent: string): DeviceInfo => {
    const ua = userAgent.toLowerCase();

    const isAndroid = ua.includes('android');
    const isIOS =
        /iphone|ipad|ipod/.test(ua) ||
        // iPadOS sometimes reports as Mac; check for touch support hint when available
        (ua.includes('mac os x') && 'ontouchend' in window);

    if (isAndroid) {
        return { isMobile: true, platform: 'android' };
    }

    if (isIOS) {
        return { isMobile: true, platform: 'ios' };
    }

    const isMobileGeneric = /mobile|android|iphone|ipad|ipod|phone/.test(ua);

    return {
        isMobile: isMobileGeneric,
        platform: 'other',
    };
};

export const getDeviceInfo = (): DeviceInfo => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
        return {
            isMobile: false,
            platform: 'other',
        };
    }

    return detectPlatformFromUserAgent(navigator.userAgent);
};

export const isStandaloneDisplayMode = (): boolean => {
    if (typeof window === 'undefined') return false;

    // Chrome / modern browsers
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
        return true;
    }

    // iOS Safari
    // @ts-expect-error non-standard
    if (window.navigator && (window.navigator as any).standalone) {
        return true;
    }

    return false;
};

export const shouldShowAddToHomePrompt = (): DeviceInfo & { shouldShow: boolean } => {
    const device = getDeviceInfo();

    const alreadyStandalone = isStandaloneDisplayMode();

    return {
        ...device,
        shouldShow: device.isMobile && !alreadyStandalone,
    };
};

