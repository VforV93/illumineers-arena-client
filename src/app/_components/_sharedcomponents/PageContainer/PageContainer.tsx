'use client';

import React from 'react';
import { cn } from '@/lib/utils';

const PAGE_SPACING = 'mx-auto w-full max-w-6xl flex-1 px-0 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4';
const NAV_SPACER = 'h-14 flex-shrink-0';

export interface PageContainerProps {
    children: React.ReactNode;
    className?: string;
    /** If true, adds a spacer div for layout alignment below navbar. Default true. */
    withNavSpacer?: boolean;
}

/**
 * Shared page layout: same outer wrapper, spacing and max-width for all content pages.
 * Use with shadcn Card inside for consistent content area (border, bg-card, shadow).
 */
export const PageContainer: React.FC<PageContainerProps> = ({
    children,
    className,
    withNavSpacer = true,
}) => {
    return (
        <div
            className={cn(
                'relative min-h-full min-h-[100dvh] flex flex-col',
                className
            )}
        >
            {withNavSpacer && <div className={NAV_SPACER} aria-hidden />}
            <div className={PAGE_SPACING}>
                {children}
            </div>
        </div>
    );
};

export default PageContainer;
