'use client';

import * as React from 'react';
import { useState } from 'react';
import { useUser } from '@/app/_contexts/User.context';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { AppInput } from '@/app/_components/ui/AppInput';
import { cn } from '@/lib/utils';

function GeneralTab() {
    const { user } = useUser();

    const [showCopiedFeedback, setShowCopiedFeedback] = useState(false);

    const usersId = user?.id ?? '';

    const handleCopyLink = (userId: string) => {
        navigator.clipboard
            .writeText(userId)
            .then(() => {
                setShowCopiedFeedback(true);
                setTimeout(() => setShowCopiedFeedback(false), 1000);
            })
            .catch(() => {});
    };

    return (
        <section className="mb-14">
            <h2 className="mb-2 text-lg font-semibold">General</h2>
            <hr className="mb-5 border-border" />
            <div className="flex flex-col">
                <h3
                    className={cn(
                        'text-base font-semibold',
                        user ? '' : 'mt-4'
                    )}
                >
                    Player ID
                </h3>
                <div className="flex mt-4 gap-0.5">
                    <AppInput
                        value={usersId}
                        readOnly
                        className="rounded-r-none w-80 max-w-[20rem]"
                    />
                    <AppButton onClick={() => handleCopyLink(usersId)}>
                        Copy Identifier
                    </AppButton>
                </div>
                {showCopiedFeedback && (
                    <span className="mt-2 block text-sm text-muted-foreground">
                        Copied!
                    </span>
                )}
            </div>
        </section>
    );
}

export default GeneralTab;
