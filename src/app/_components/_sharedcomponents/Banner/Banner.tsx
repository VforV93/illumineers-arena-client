'use client';

import React from 'react';
import { TITLE, SUBTITLE } from '@/app/_utils/commonStrings';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover';

const BETA_DISCLAIMER =
    'This is a beta version of the software. You may experience some slowdowns and unexpected disconnections. Your feedback helps us improve.';

const LorcanaBanner: React.FC = () => (
    <>
        {/* Banner background layer */}
        <div
            className="absolute top-0 left-0 h-[316px] w-full flex items-center overflow-hidden -z-10 px-[2%]"
            aria-hidden
        >
            <div className="absolute top-0 right-0 w-[calc(100%-240px)] min-w-[400px] h-full -z-10 flex [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_0%,rgba(0,0,0,1)_50%,rgba(0,0,0,0)_100%)]">
                <div
                    className="flex-1 bg-cover bg-center [clip-path:polygon(150px_0,100%_0,calc(100%-150px)_326px,0_326px)] -mr-[152px] max-[800px]:mr-0"
                    style={{ backgroundImage: "url('/lorcana/banner/banner1.webp')" }}
                />
                <div
                    className="flex-1 bg-cover bg-center [clip-path:polygon(150px_0,100%_0,calc(100%-150px)_326px,0_326px)] max-[1200px]:-ml-0.5 max-[800px]:hidden"
                    style={{ backgroundImage: "url('/lorcana/banner/banner2.webp')" }}
                />
                <div
                    className="flex-1 bg-cover bg-center [clip-path:polygon(150px_0,100%_0,calc(100%-150px)_326px,0_326px)] -ml-[152px] max-[1200px]:hidden"
                    style={{ backgroundImage: "url('/lorcana/banner/banner3.webp')" }}
                />
                <div
                    className="flex-1 bg-cover bg-center [clip-path:polygon(150px_0,100%_0,calc(100%-150px)_326px,0_326px)] -ml-[152px] max-[1600px]:hidden"
                    style={{ backgroundImage: "url('/lorcana/banner/banner4.webp')" }}
                />
            </div>
        </div>

        {/* Title + Beta badge + Subtitle */}
        <div className="absolute top-0 left-0 z-10 mt-8 ml-4 pointer-events-auto">
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                <h1 className="text-[2.75rem] font-bold tracking-tight mb-1 drop-shadow-[0_2px_8px_rgba(255,222,109,0.65)] text-foreground">
                    {TITLE}
                </h1>
                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            type="button"
                            className="text-[0.65rem] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/50 bg-amber-500/15 text-amber-800 dark:bg-amber-500/25 dark:text-amber-200 cursor-pointer hover:bg-amber-500/25 dark:hover:bg-amber-500/35 focus:outline-none focus:ring-2 focus:ring-amber-500/50 min-h-[44px] min-w-[44px] flex items-center justify-center touch-manipulation"
                            aria-label="Beta version – more info"
                        >
                            Beta version
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="max-w-[420px] bg-popover text-popover-foreground border-border">
                        {BETA_DISCLAIMER}
                    </PopoverContent>
                </Popover>
            </div>
            <p className="text-base m-0 text-muted-foreground">{SUBTITLE}</p>
        </div>
    </>
);

export default LorcanaBanner;
