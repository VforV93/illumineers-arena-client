'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface IBanner {
    image: string;
    source: string;
    selected?: boolean;
    onClick?: () => void;
    disabled?: boolean;
}

function Banner({
    image,
    source,
    selected,
    onClick,
    disabled,
}: IBanner) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex flex-col items-center justify-between h-[8rem] w-[16rem] rounded-lg border border-border/50 transition-colors overflow-hidden',
                selected && 'bg-primary/20',
                !disabled && 'hover:bg-primary/20',
                disabled && 'bg-muted cursor-not-allowed opacity-50'
            )}
        >
            <div
                className="h-[75%] w-full bg-cover bg-center bg-no-repeat rounded-t-md"
                style={{ backgroundImage: `url(${image})` }}
            />
            <div className="h-[25%] flex items-center justify-center px-2">
                <span className="text-sm font-medium">{source}</span>
            </div>
        </button>
    );
}

export default Banner;
