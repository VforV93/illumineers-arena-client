import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import type { DropActionType } from '@/app/_contexts/DropHighlight.context';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

const challengeArrowStyles = `
@keyframes challenge-arrow-flow {
    0% { stroke-dashoffset: 32; }
    100% { stroke-dashoffset: 0; }
}
`;

export interface ChallengeArrowProps {
    fromRect: DOMRect;
    toRect: DOMRect;
}

/** Dotted red arrow from source to target with flow animation, used during challenge drag-and-drop. */
export const ChallengeArrow: React.FC<ChallengeArrowProps> = ({ fromRect, toRect }) => {
    const [viewport, setViewport] = useState({ w: 0, h: 0 });
    useEffect(() => {
        const update = () =>
            setViewport({ w: window.innerWidth, h: window.innerHeight });
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    if (viewport.w === 0 || viewport.h === 0) return null;

    const fromX = fromRect.left + fromRect.width / 2;
    const fromY = fromRect.top + fromRect.height / 2;
    const toX = toRect.left + toRect.width / 2;
    const toY = toRect.top + toRect.height / 2;

    // Parabolic arc: always bulge upward (top-to-bottom curve) whether coming from left or right
    const dx = toX - fromX;
    const dy = toY - fromY;
    const mx = (fromX + toX) / 2;
    const my = (fromY + toY) / 2;
    const len = Math.hypot(dx, dy);
    const bulge = 0.3; // arc intensity (fraction of line length)
    // Pick perpendicular that points upward (negative y in screen coords)
    const perpX = dx >= 0 ? dy : -dy;
    const perpY = dx >= 0 ? -dx : dx;
    const ctrlX = mx + (perpX / len || 0) * len * bulge;
    const ctrlY = my + (perpY / len || 0) * len * bulge;
    const pathD = `M ${fromX} ${fromY} Q ${ctrlX} ${ctrlY} ${toX} ${toY}`;

    return (
        <svg
            width={viewport.w}
            height={viewport.h}
            viewBox={`0 0 ${viewport.w} ${viewport.h}`}
            preserveAspectRatio="none"
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                pointerEvents: 'none',
                zIndex: 1999,
            }}
            xmlns="http://www.w3.org/2000/svg"
        >
            <style>{challengeArrowStyles}</style>
            <defs>
                <marker
                    id="challenge-arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="9"
                    refY="3.5"
                    orient="auto"
                >
                    <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                </marker>
            </defs>
            <path
                d={pathD}
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 10"
                strokeDashoffset="0"
                markerEnd="url(#challenge-arrowhead)"
                style={{
                    animation: 'challenge-arrow-flow 0.6s linear infinite',
                }}
            />
        </svg>
    );
};

interface BaseSVGProps extends React.SVGProps<SVGSVGElement> {
    width?: number | string;
    height?: number | string;
    stroke?: string;
    fill?: string;
}

const BaseSVG: React.FC<BaseSVGProps> = ({ width = '100%', height = '100%', children, ...props }) => {
    return (
        <svg
            width={width}
            height={height}
            fill="none"
            stroke="white"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            {children}
        </svg>
    );
};

export const UnitBoardBorder: React.FC<BaseSVGProps> = (props) => {
    return (
        <BaseSVG {...props} viewBox="0 0 64 64">
            <line x1="32" y1="16" x2="32" y2="48" strokeWidth="4" />
        </BaseSVG>
    );
};

const DROP_ACTION_ICONS: Record<DropActionType, string | null> = {
    play: null,
    challenge: '/lorcana/game/challenger.svg',
    playWithSing: '/lorcana/game/singer.svg',
    playWithSingTogether: '/lorcana/game/singerTogether.svg',
    playWithShift: '/lorcana/game/shift.svg',
    moveToLocation: '/lorcana/game/castle.svg',
    ink: '/lorcana/game/ink.svg',
    quest: '/lorcana/ability/Lore.svg',
};

export interface DropActionIconProps {
    action: DropActionType;
    size?: number;
}

/** Icon shown above the dragged card indicating the drop action (play, challenge, sing, shift, move). */
export const DropActionIcon: React.FC<DropActionIconProps> = ({ action, size = 40 }) => {
    if (action === 'play') {
        return (
            <PlayArrowIcon
                sx={{
                    width: size,
                    height: size,
                    color: 'white',
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
                }}
            />
        );
    }
    const src = DROP_ACTION_ICONS[action];
    if (!src) return null;
    return (
        <Box
            component="img"
            src={src}
            alt=""
            sx={{
                width: size,
                height: size,
                objectFit: 'contain',
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
            }}
        />
    );
};
