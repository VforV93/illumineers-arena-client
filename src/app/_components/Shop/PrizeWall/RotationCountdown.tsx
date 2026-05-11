'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';

export interface RotationCountdownProps {
    endsAt: string;
}

function formatRemaining(ms: number): string {
    if (ms <= 0) {
        return 'Rotation ended';
    }
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    if (days > 0) {
        return `${days}d ${hours}h`;
    }
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${seconds}s`;
}

export function RotationCountdown({ endsAt }: RotationCountdownProps): React.ReactElement {
    const [now, setNow] = useState<number>(() => Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    const endTime = new Date(endsAt).getTime();
    const remaining = endTime - now;

    return (
        <div className="text-sm font-medium text-muted-foreground">
            <span>Ends in </span>
            <span className="font-mono text-foreground">{formatRemaining(remaining)}</span>
        </div>
    );
}

export default RotationCountdown;
