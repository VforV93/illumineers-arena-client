'use client';

import React from 'react';
import { IBlockedUser } from '@/app/_components/_sharedcomponents/Preferences/Preferences.types';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const BlockedUser: React.FC<IBlockedUser> = ({ username }) => (
    <div className="flex flex-row items-center mb-2.5 gap-2">
        <span className="font-medium text-base leading-tight text-muted-foreground ml-2 w-60">
            {username}
        </span>
        <AppButton variant="secondary" size="sm">
            Unblock
        </AppButton>
    </div>
);

export default BlockedUser;
