'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { resolveBoardBackgroundUrl } from '@/app/_utils/s3Utils';

const bgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
};

interface BoardBackgroundProps {
    activeBackground: string;
}

function BoardBackground({ activeBackground }: BoardBackgroundProps) {
    const [baseBackground, setBaseBackground] = useState(activeBackground);
    const [overlay, setOverlay] = useState<{ bg: string; key: number } | null>(null);
    const keyRef = useRef(0);

    useEffect(() => {
        if (activeBackground === baseBackground) return;
        keyRef.current += 1;
        setOverlay({ bg: activeBackground, key: keyRef.current });
    }, [activeBackground, baseBackground]);

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}>
            <div
                style={{
                    ...bgStyle,
                    backgroundImage: `url(${resolveBoardBackgroundUrl(baseBackground)})`,
                }}
            />
            <AnimatePresence>
                {overlay && (
                    <motion.div
                        key={overlay.key}
                        style={{
                            ...bgStyle,
                            backgroundImage: `url(${resolveBoardBackgroundUrl(overlay.bg)})`,
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.7, ease: 'easeInOut' }}
                        onAnimationComplete={() => {
                            setBaseBackground(overlay.bg);
                            setOverlay(null);
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

export default BoardBackground;
