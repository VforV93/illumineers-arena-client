'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface VolumeSliderProps {
    label: string;
    description: string;
    defaultValue?: number;
    onChange?: (value: number) => void;
    onChangeCommitted?: (value: number) => void;
    disabled?: boolean;
}

function VolumeSlider({
    label,
    description,
    defaultValue = 75,
    onChange,
    onChangeCommitted,
    disabled = false,
}: VolumeSliderProps) {
    const [volume, setVolume] = useState(disabled ? 0 : defaultValue);

    useEffect(() => {
        setVolume(disabled ? 0 : defaultValue);
    }, [defaultValue, disabled]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(e.target.value);
        setVolume(value);
        onChange?.(value);
    };

    const handleMouseUp = () => {
        onChangeCommitted?.(volume);
    };

    return (
        <div className="flex flex-row items-center mb-4">
            <div className="flex flex-col w-[13.8rem] mr-8">
                <span className="text-base font-semibold leading-tight text-left mb-2">
                    {label}
                </span>
                <span className="text-sm font-medium text-muted-foreground leading-tight text-left">
                    {description}
                </span>
            </div>
            <div className="flex-1 max-w-[300px] flex items-center gap-4">
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={disabled ? 0 : volume}
                    onChange={handleChange}
                    onMouseUp={handleMouseUp}
                    onTouchEnd={handleMouseUp}
                    disabled={disabled}
                    className={cn(
                        'flex-1 h-2.5 rounded-full appearance-none cursor-pointer',
                        'bg-muted accent-primary',
                        disabled && 'opacity-50 cursor-not-allowed'
                    )}
                />
                <span className="min-w-[40px] text-center text-sm font-semibold text-primary">
                    {volume}%
                </span>
            </div>
        </div>
    );
}

export default VolumeSlider;
