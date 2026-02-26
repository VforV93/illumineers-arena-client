'use client';
import React from 'react';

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
const BANNER_TOP = 35; // px da top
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
            className="absolute left-0 h-[316px] w-full overflow-hidden -z-10"
            style={{ top: `${BANNER_TOP}px` }}
            aria-hidden
        >
            <div className="h-full w-full overflow-hidden [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0)_0%,rgba(0,0,0,1)_25%,rgba(0,0,0,1)_75%,rgba(0,0,0,0)_100%)]">
                <div
                    className="flex h-full w-max animate-banner-scroll-left"
                    style={{ willChange: 'transform' }}
                >
                    <BannerTrack images={BANNER_IMAGES} />
                    <BannerTrack images={BANNER_IMAGES} continuation />
                </div>
            </div>
        </div>
    </>
);

export default LorcanaBanner;
