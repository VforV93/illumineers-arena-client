'use client';

import React, { useState } from 'react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { DISCORD_LINK } from '@/app/_utils/commonStrings';

function BugReport() {
    const [bugReportOpen, setBugReportOpen] = useState(false);

    return (
        <>
            <section className="mb-0">
                <h3 className="mb-2 text-lg font-semibold">Thanks for playing</h3>
                <hr className="mb-5 border-border" />
                <p className="mb-8 text-muted-foreground text-sm font-medium leading-tight">
                    If you run into any issues, please let us know in{' '}
                    <a
                        href={DISCORD_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 underline text-primary hover:no-underline"
                    >
                        Discord
                    </a>
                    . Thanks!
                </p>
                <div className="flex flex-row items-center mb-5">
                    <AppButton
                        variant="primary"
                        onClick={() => setBugReportOpen(true)}
                    >
                        Report Bug
                    </AppButton>
                    <span className="ml-8 text-muted-foreground text-sm font-medium leading-tight">
                        Report a bug to the developer team.
                    </span>
                </div>
            </section>
            <BugReportDialog
                open={bugReportOpen}
                onClose={() => setBugReportOpen(false)}
            />
        </>
    );
}

export default BugReport;
