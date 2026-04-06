'use client';

import React, { useState } from 'react';
import BlockedUser from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BlockedUser';
import { AppInput } from '@/app/_components/ui/AppInput';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

function BlockListTab() {
    const [showBlockedFeedback, setShowBlockedFeedback] = useState(false);

    const handleBlock = () => {
        setShowBlockedFeedback(true);
        setTimeout(() => setShowBlockedFeedback(false), 1000);
    };

    return (
        <>
            <section className="mb-14">
                <div className="flex flex-col">
                    <span className="text-foreground font-medium">User to block</span>
                    <div className="flex mt-4 gap-0.5">
                        <AppInput
                            className="rounded-r-none w-80 flex-1 max-w-[20rem]"
                            value=""
                            readOnly
                            placeholder="Username"
                        />
                        <AppButton
                            variant="primary"
                            onClick={handleBlock}
                            className="rounded-l-none"
                        >
                            Block
                        </AppButton>
                    </div>
                    {showBlockedFeedback && (
                        <span className="mt-2 text-sm text-muted-foreground">
                            Blocked!
                        </span>
                    )}
                </div>
            </section>
            <section className="mb-0">
                <h2 className="mb-2 text-xl font-semibold">Users blocked</h2>
                <hr className="mb-5 border-border" />
                <BlockedUser username="NastyPlayer32" />
                <BlockedUser username="NastyPlayer32" />
                <BlockedUser username="NastyPlayer32" />
                <BlockedUser username="NastyPlayer32" />
                <BlockedUser username="NastyPlayer32" />
            </section>
        </>
    );
}

export default BlockListTab;
