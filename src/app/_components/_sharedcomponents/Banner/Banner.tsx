'use client';

import React from 'react';
import { TITLE, SUBTITLE } from '@/app/_utils/commonStrings';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover';

const BETA_DISCLAIMER =
    'This is a beta version of the software. You may experience some slowdowns and unexpected disconnections. Your feedback helps us improve.';

const BANNER_IMAGES = [
    '/lorcana/banner/banner1.webp',
    '/lorcana/banner/banner2.webp',
    '/lorcana/banner/banner3.webp',
    '/lorcana/banner/banner4.webp',
    '/lorcana/banner/banner5.webp',
    '/lorcana/banner/banner6.webp',
    '/lorcana/banner/banner7.webp',
];

const BANNER_OVERLAP = 200;
const bannerClipClass =
    'flex-shrink-0 w-[min(580px,38vw)] min-w-[380px] bg-cover bg-center [clip-path:polygon(150px_0,100%_0,calc(100%-150px)_326px,0_326px)]';

function BannerTrack({ images, continuation }: { images: string[]; continuation?: boolean }) {
    return (
        <div className="flex h-full flex-nowrap" style={{ width: 'max-content' }}>
            {images.map((src, i) => (
                <div
                    key={src + i}
                    className={bannerClipClass}
                    style={{
                        backgroundImage: `url('${src}')`,
                        marginLeft: i === 0 && !continuation ? 0 : -BANNER_OVERLAP,
                    }}
                />
            ))}
        </div>
    );
}

const LorcanaBanner: React.FC = () => (
    <>
        {/* Banner background layer with infinite scroll left */}
        <div
            className="absolute top-0 left-0 h-[316px] w-full overflow-hidden -z-10"
            aria-hidden
        >
            <div className="h-full w-full overflow-hidden [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_0%,rgba(0,0,0,1)_50%,rgba(0,0,0,0)_100%)]">
                <div
                    className="flex h-full w-max animate-banner-scroll-left"
                    style={{ willChange: 'transform' }}
                >
                    <BannerTrack images={BANNER_IMAGES} />
                    <BannerTrack images={BANNER_IMAGES} continuation />
                </div>
            </div>
        </div>

        {/* Title + Beta badge + Subtitle */}
        {/* <div className="absolute top-0 left-0 z-10 mt-8 ml-4 pointer-events-auto">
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
                            Beta
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="max-w-[420px] bg-popover text-popover-foreground border-border">
                        {BETA_DISCLAIMER}
                    </PopoverContent>
                </Popover>
            </div>
            <p className="text-base m-0 text-muted-foreground">{SUBTITLE}</p>
        </div> */}
    </>
);

export default LorcanaBanner;
