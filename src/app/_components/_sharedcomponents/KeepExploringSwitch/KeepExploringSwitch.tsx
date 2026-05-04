'use client';

import React from 'react';
import { Switch } from '@/app/_components/ui/switch';
import { cn } from '@/lib/utils';

export interface KeepExploringSwitchProps {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    switchClassName?: string;
    labelClassName?: string;
}

/**
 * Shared "Keep exploring" toggle for Quick Match and Ranked queue forms.
 * Preference is stored via {@link useBackgroundQueueMode}.
 */
const KeepExploringSwitch: React.FC<KeepExploringSwitchProps> = ({
    checked,
    onCheckedChange,
    disabled,
    switchClassName,
    labelClassName,
}) => (
    <label className="flex items-center gap-2 cursor-pointer select-none">
        <Switch
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            className={switchClassName}
            aria-label="Keep exploring after joining queue"
        />
        <span
            className={cn('text-xs text-muted-foreground whitespace-nowrap', labelClassName)}
        >
            Keep exploring
        </span>
    </label>
);

export default KeepExploringSwitch;
