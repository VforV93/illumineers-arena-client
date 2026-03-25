'use client';

import { useEffect, useState } from 'react';
import { DeviceInfo, shouldShowAddToHomePrompt } from '../_utils/deviceDetection';

export interface UseDeviceInfoResult extends DeviceInfo {
    isReady: boolean;
    shouldShowAddToHome: boolean;
}

const initialState: UseDeviceInfoResult = {
    isReady: false,
    isMobile: false,
    platform: 'other',
    shouldShowAddToHome: false,
};

export const useDeviceInfo = (): UseDeviceInfoResult => {
    const [state, setState] = useState<UseDeviceInfoResult>(initialState);

    useEffect(() => {
        const info = shouldShowAddToHomePrompt();

        setState({
            isReady: true,
            isMobile: info.isMobile,
            platform: info.platform,
            shouldShowAddToHome: info.shouldShow,
        });
    }, []);

    return state;
};

export default useDeviceInfo;

