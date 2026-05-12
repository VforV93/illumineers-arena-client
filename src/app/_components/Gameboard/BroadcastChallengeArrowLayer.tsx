'use client';

import React from 'react';
import { Box } from '@mui/material';
import { ChallengeArrow } from '@/app/_components/Gameboard/_subcomponents/gameboardSvgs';
import { useGame } from '@/app/_contexts/Game.context';

const ARROW_MS = 500;

function measureCardRects(sourceCardUuid: string, targetCardUuid: string): { from: DOMRect; to: DOMRect } | null {
    if (typeof document === 'undefined') {
        return null;
    }
    const fromEl = document.querySelector(`[data-card-uuid="${CSS.escape(sourceCardUuid)}"]`);
    const toEl = document.querySelector(`[data-card-uuid="${CSS.escape(targetCardUuid)}"]`);
    if (!fromEl || !toEl) {
        return null;
    }
    return {
        from: fromEl.getBoundingClientRect(),
        to: toEl.getBoundingClientRect(),
    };
}

/** Shows the same challenge arrow animation on every client when a challenge directAction succeeds (server `challengeArrow` event). */
export default function BroadcastChallengeArrowLayer() {
    const { challengeArrowCue } = useGame();
    const [rects, setRects] = React.useState<{ from: DOMRect; to: DOMRect } | null>(null);

    React.useEffect(() => {
        if (!challengeArrowCue) {
            return;
        }
        const { sourceCardUuid, targetCardUuid } = challengeArrowCue;
        let cancelled = false;

        const apply = () => {
            const next = measureCardRects(sourceCardUuid, targetCardUuid);
            if (!cancelled && next) {
                setRects(next);
            }
        };

        apply();
        const raf = requestAnimationFrame(apply);

        const t = window.setTimeout(() => {
            cancelled = true;
            setRects(null);
        }, ARROW_MS);

        return () => {
            cancelled = true;
            cancelAnimationFrame(raf);
            clearTimeout(t);
        };
    }, [challengeArrowCue]);

    if (!rects) {
        return null;
    }

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 2000,
            }}
        >
            <ChallengeArrow fromRect={rects.from} toRect={rects.to} />
        </Box>
    );
}
