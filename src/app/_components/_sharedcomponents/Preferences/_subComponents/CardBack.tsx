'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface ICardBack {
    image: string;
    source: string;
    selected?: boolean;
    onClick?: () => void;
    disabled?: boolean;
}

function CardBack({
    image,
    source,
    selected,
    onClick,
    disabled,
}: ICardBack) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex flex-col items-center h-[13.5rem] w-[10.5rem] rounded-lg border border-border/50 transition-colors',
                selected && 'bg-primary/20',
                !disabled && 'hover:bg-primary/20',
                disabled && 'bg-muted cursor-not-allowed opacity-50'
            )}
        >
            <div
                className="w-full h-[80%] bg-contain bg-center bg-no-repeat mt-4 m-auto rounded-md"
                style={{ backgroundImage: `url(${image})` }}
            />
            <div className="h-[20%] flex items-center">
                <span className="text-sm font-medium">{source}</span>
            </div>
        </button>
    );
}

export default CardBack;
