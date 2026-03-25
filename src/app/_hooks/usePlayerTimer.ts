'use client';

import { useEffect, useState } from 'react';

export function usePlayerTimer(timeRemaining: number | undefined, timeRemainingStatus?: string) {
    const [countdown, setCountdown] = useState<number | undefined>(timeRemaining);

    useEffect(() => {
        if (timeRemaining !== undefined) setCountdown(timeRemaining);
    }, [timeRemaining]);

    useEffect(() => {
        if (countdown === undefined || countdown <= 0) return;
        const t = setInterval(() => setCountdown((p) => (p === undefined || p <= 0 ? 0 : p - 1)), 1000);
        return () => clearInterval(t);
    }, [countdown]);

    const isWarning = timeRemainingStatus === 'Warning';
    const isDanger = timeRemainingStatus === 'Danger' || countdown === 0 || countdown === undefined;
    const timerColor = isWarning
        ? 'rgba(220, 185, 0, 1)'
        : isDanger
          ? 'rgba(255, 0, 0, 1)'
          : '#10b981';

    return { countdown, timerColor, isWarning, isDanger };
}
