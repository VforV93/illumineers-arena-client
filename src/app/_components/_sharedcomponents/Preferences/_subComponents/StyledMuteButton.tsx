'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface StyledMuteButtonProps {
    defaultChecked?: boolean;
    disabled?: boolean;
    onChange?: (muted: boolean) => void;
}

function UnmutedIcon({ className }: { className?: string }) {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn('shrink-0', className)}
        >
            <path
                d="M11 5L6 9H2V15H6L11 19V5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            <path
                d="M19.07 4.93C20.9463 6.80629 21.9999 9.34809 21.9999 12C21.9999 14.6519 20.9463 17.1937 19.07 19.07"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 12C17.0039 13.3308 16.4774 14.6024 15.54 15.54"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function MutedIcon({ className }: { className?: string }) {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn('shrink-0', className)}
        >
            <path
                d="M11 5L6 9H2V15H6L11 19V5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="currentColor"
            />
            <line
                x1="23"
                y1="9"
                x2="17"
                y2="15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <line
                x1="17"
                y1="9"
                x2="23"
                y2="15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

function StyledMuteButton({
    defaultChecked = false,
    disabled = false,
    onChange,
}: StyledMuteButtonProps) {
    const [isMuted, setIsMuted] = useState(defaultChecked);

    useEffect(() => {
        setIsMuted(defaultChecked);
    }, [defaultChecked]);

    const handleToggle = () => {
        if (disabled) return;
        const newState = !isMuted;
        setIsMuted(newState);
        onChange?.(newState);
    };

    return (
        <button
            type="button"
            onClick={handleToggle}
            disabled={disabled}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className={cn(
                'flex items-center justify-center w-8 h-8 p-0 rounded-md border transition-all flex-shrink-0',
                disabled
                    ? 'bg-muted text-muted-foreground border-border cursor-not-allowed opacity-80'
                    : 'bg-primary text-primary-foreground border-primary shadow-md hover:bg-primary/90 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                isMuted && !disabled && 'shadow-lg'
            )}
        >
            {disabled || isMuted ? (
                <MutedIcon className="text-inherit" />
            ) : (
                <UnmutedIcon className="text-inherit" />
            )}
        </button>
    );
}

export default StyledMuteButton;
