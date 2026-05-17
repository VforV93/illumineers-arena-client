'use client';

import { Box, Typography } from '@mui/material';

/**
 * Top-of-screen banner for Deep Trouble co-op games. Shows Ursula's identity, her threat
 * track (X / 40), her per-turn draw count, and a clear "Ursula's turn" indicator since she
 * has no socket — players need to know when she's acting and when control rotates back.
 *
 * Positioned as an overlay sitting just above the underlying GameBoardDesktop opponent zone
 * so it's the first thing players' eyes hit at the top of the board.
 */
export interface IUrsulaHeaderProps {
    lore: number;
    loreToWin: number;
    drawCount: number;
    humansCount: number;
    isActive: boolean;
}

export default function UrsulaHeader(props: IUrsulaHeaderProps) {
    const { lore, loreToWin, drawCount, humansCount, isActive } = props;
    const dangerLevel = lore / Math.max(1, loreToWin);
    const trackColor =
        dangerLevel >= 0.75 ? 'var(--initiative-red, #d33)' :
        dangerLevel >= 0.5  ? '#d99' :
        'rgba(160, 90, 180, 0.85)'; // ursula purple

    return (
        <Box
            sx={{
                position: 'absolute',
                top: '0.25rem',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem',
                padding: '0.4rem 1rem',
                borderRadius: '0.6rem',
                background: 'linear-gradient(90deg, rgba(40,0,60,0.85), rgba(20,0,30,0.85))',
                border: isActive ? '2px solid var(--initiative-red, #d33)' : '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                zIndex: 60,
                fontSize: '0.85rem',
                boxShadow: isActive ? '0 0 18px rgba(220,40,40,0.6)' : '0 2px 8px rgba(0,0,0,0.4)',
                transition: 'box-shadow .3s, border .3s',
                pointerEvents: 'none',
                userSelect: 'none',
            }}
        >
            <Typography variant="body2" sx={{ fontWeight: 700, letterSpacing: '0.05em' }}>
                URSULA
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 120 }}>
                <Box sx={{ fontSize: '0.7rem', opacity: 0.8 }}>Threat</Box>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                    <Box sx={{ fontWeight: 800, fontSize: '1.2rem', color: trackColor }}>
                        {lore}
                    </Box>
                    <Box sx={{ fontSize: '0.85rem', opacity: 0.7 }}>/ {loreToWin}</Box>
                </Box>
                <Box
                    sx={{
                        width: '100%',
                        height: 4,
                        marginTop: '0.2rem',
                        borderRadius: 2,
                        background: 'rgba(255,255,255,0.12)',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            width: `${Math.min(100, dangerLevel * 100)}%`,
                            height: '100%',
                            background: trackColor,
                            transition: 'width .35s',
                        }}
                    />
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ fontSize: '0.7rem', opacity: 0.8 }}>Draws</Box>
                <Box sx={{ fontWeight: 700 }}>{drawCount}/turn</Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ fontSize: '0.7rem', opacity: 0.8 }}>Players</Box>
                <Box sx={{ fontWeight: 700 }}>{humansCount}</Box>
            </Box>
            {isActive && (
                <Box
                    sx={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '0.4rem',
                        background: 'var(--initiative-red, #d33)',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        letterSpacing: '0.08em',
                    }}
                >
                    URSULA&apos;S TURN
                </Box>
            )}
        </Box>
    );
}
