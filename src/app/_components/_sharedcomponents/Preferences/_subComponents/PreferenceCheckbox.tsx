'use client';

import React from 'react';
import { AppCheckbox } from '@/app/_components/ui/AppCheckbox/AppCheckbox';

export interface PreferenceCheckboxProps {
    onChange?: (checked: boolean) => void;
    defaultChecked?: boolean;
    disabled?: boolean;
}

function PreferenceCheckbox({
    onChange,
    defaultChecked = false,
    disabled = false,
}: PreferenceCheckboxProps) {
    const [checked, setChecked] = React.useState(defaultChecked);

    React.useEffect(() => {
        setChecked(defaultChecked);
    }, [defaultChecked]);

    const handleCheckedChange = (value: boolean) => {
        if (disabled) return;
        setChecked(value);
        onChange?.(value);
    };

    return (
        <AppCheckbox
            checked={checked}
            onCheckedChange={handleCheckedChange}
            disabled={disabled}
            className="flex-shrink-0"
        />
    );
}

export default PreferenceCheckbox;
