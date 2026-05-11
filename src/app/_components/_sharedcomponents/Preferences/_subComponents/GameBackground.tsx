'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface IGameBackground {
    image: string;
    source: string;
    selected?: boolean;
    onClick?: () => void;
    disabled?: boolean;
}

function GameBackground({
    image,
    source,
    selected,
    onClick,
    disabled,
}: IGameBackground) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex flex-col items-center justify-between w-[16rem] rounded-lg border border-border/50 transition-colors overflow-hidden',
                selected && 'bg-primary/20 border-primary',
                !disabled && 'cursor-pointer hover:bg-primary/20',
                disabled && 'bg-muted cursor-not-allowed opacity-50'
            )}
        >
            <div
                className="w-full aspect-[16/9] bg-cover bg-center rounded-md mt-2 mx-2"
                style={{ backgroundImage: `url(${image})` }}
            />
            <div className="h-10 flex items-center justify-center px-2">
                <span className="text-sm font-medium">{source}</span>
            </div>
        </button>
    );
}

export default GameBackground;
