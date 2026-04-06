'use client';

import React from 'react';
import { AppCheckbox } from '@/app/_components/ui/AppCheckbox/AppCheckbox';
import { IPreferenceOptions } from '@/app/_components/_sharedcomponents/Preferences/Preferences.types';
import StyledMuteButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/StyledMuteButton';
import { cn } from '@/lib/utils';

export interface PreferenceOptionWithIconProps extends IPreferenceOptions {
    iconType?: 'checkbox' | 'mute';
    onChange?: (value: boolean) => void;
    defaultChecked?: boolean;
    disabled?: boolean;
}

function PreferenceOptionWithIcon({
    option,
    optionDescription,
    iconType = 'checkbox',
    onChange,
    defaultChecked = false,
    disabled = false,
}: PreferenceOptionWithIconProps) {
    const [checked, setChecked] = React.useState(defaultChecked);

    React.useEffect(() => {
        setChecked(defaultChecked);
    }, [defaultChecked]);

    const handleCheckedChange = (value: boolean) => {
        if (disabled) return;
        setChecked(value);
        onChange?.(value);
    };

    const renderIcon = () => {
        switch (iconType) {
            case 'mute':
                return (
                    <StyledMuteButton
                        onChange={onChange}
                        defaultChecked={defaultChecked}
                        disabled={disabled}
                    />
                );
            case 'checkbox':
            default:
                return (
                    <AppCheckbox
                        checked={checked}
                        onCheckedChange={handleCheckedChange}
                        disabled={disabled}
                        className="flex-shrink-0"
                    />
                );
        }
    };

    return (
        <div className="flex flex-row items-center gap-3">
            {renderIcon()}
            <div className="mb-0.5 flex flex-col">
                <span
                    className={cn(
                        'ml-4 text-base font-semibold leading-tight text-left w-44',
                        disabled && 'opacity-50'
                    )}
                >
                    {option}
                </span>
                <span
                    className={cn(
                        'ml-8 text-sm font-medium text-muted-foreground leading-tight text-left',
                        disabled && 'text-muted-foreground/70'
                    )}
                >
                    {optionDescription}
                </span>
            </div>
        </div>
    );
}

export default PreferenceOptionWithIcon;
