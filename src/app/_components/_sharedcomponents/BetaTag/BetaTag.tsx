'use client';

import React from 'react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/app/_components/ui/popover';

const BETA_DISCLAIMER = 'This is a beta version of the software. You may experience some slowdowns and unexpected disconnections. Your feedback helps us improve.';
/**
 * Beta badge with popover disclaimer. Use next to app title or in header.
 */
const BetaTag: React.FC = () => (
    <Popover>
        <PopoverTrigger asChild>
            <button
                type="button"
                className="text-[0.65rem] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500 bg-amber-400/80 text-amber-900 dark:bg-amber-500/85 dark:text-amber-950 dark:border-amber-400 cursor-pointer hover:bg-amber-500/90 dark:hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 dark:focus:ring-offset-gray-900 shrink-0"
                aria-label="Beta version – more info"
            >
                Beta
            </button>
        </PopoverTrigger>
        <PopoverContent
            align="start"
            className="max-w-[420px]"
        >
            {BETA_DISCLAIMER}
        </PopoverContent>
    </Popover>
);

export default BetaTag;
