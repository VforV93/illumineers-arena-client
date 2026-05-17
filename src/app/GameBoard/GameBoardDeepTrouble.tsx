'use client';

import { Box } from '@mui/material';
import { useMemo } from 'react';
import type { GameBoardLayoutProps } from './GameBoard.types';
import GameBoardDesktop from './GameBoardDesktop';
import AllyMiniBoard from '../_components/Gameboard/AllyMiniBoard';
import UrsulaHeader from '../_components/Gameboard/UrsulaHeader';
import { useGame } from '../_contexts/Game.context';

/**
 * Ursula's per-turn draw count by player count, with sticky thresholds. Mirrors the
 * server-side ursulaDrawCount table — duplicated here only for the UI indicator so the
 * frontend doesn't need a round-trip on every state diff.
 */
function ursulaDrawCount(humans: number, lore: number, peakLore: number): number {
    const l = Math.max(lore, peakLore);
    switch (humans) {
        case 1: return l >= 20 ? 3 : 2;
        case 2: return l >= 30 ? 4 : l >= 10 ? 3 : 2;
        case 3: return l >= 20 ? 4 : 3;
        case 4: return l >= 30 ? 4 : l >= 10 ? 4 : 3;
        default: return 2;
    }
}

/**
 * Layout for "Illumineer's Quest – Deep Trouble" (2-4 player co-op vs Ursula).
 *
 * MVP composition: reuses GameBoardDesktop to render the focused player ("you") vs Ursula
 * (treated as the single opponent), and overlays a vertical "ally rail" along the right edge
 * that shows compact read-only mini-boards for the other human players. This keeps the
 * existing useHandleCards / GameBoardDesktop machinery intact while making allies visible.
 *
 * Follow-ups: click-to-focus an ally (swap which player the main board renders), animate
 * Ursula's row resolution, show Ursula's lore-to-40 track + draw-count indicator, and
 * eventually replace this overlay with a custom grid that puts Ursula full-width on top
 * and tiles all 2-4 ally boards below.
 */
export default function GameBoardDeepTrouble(props: GameBoardLayoutProps) {
    const { gameState, connectedPlayer } = useGame();

    const ursula = useMemo(() => {
        if (!gameState?.players) return null;
        const entry = (Object.entries(gameState.players) as Array<[string, any]>).find(
            ([, p]) => p?.user?.id === 'ursula_deep_trouble' || p?.isUrsula
        );
        return entry ? entry[1] : null;
    }, [gameState]);

    const humansCount = useMemo(() => {
        if (!gameState?.players) return 0;
        return (Object.values(gameState.players) as any[]).filter(
            (p) => p?.user?.id !== 'ursula_deep_trouble' && !p?.isUrsula
        ).length;
    }, [gameState]);

    const allies = useMemo(() => {
        if (!gameState?.players) return [];
        const all = Object.entries(gameState.players) as Array<[string, any]>;
        return all
            .filter(([name, p]) => name !== connectedPlayer && p?.user?.id !== 'ursula_deep_trouble' && !p?.isUrsula)
            .map(([name, p]) => ({
                name,
                avatarUrl: p?.user?.settings?.avatar ? `/lorcana/avatar/${p.user.settings.avatar}` : undefined,
                lore: p?.lore ?? 0,
                loreToWin: p?.loreToWin ?? 20,
                handCount: p?.cardPiles?.hand?.length ?? 0,
                deckCount: p?.numCardsInDeck ?? 0,
                inPlayCount: (p?.cardPiles?.play?.length ?? 0) + (p?.cardPiles?.items?.length ?? 0),
                isActive: !!p?.isActivePlayer,
            }));
    }, [gameState, connectedPlayer]);

    const ursulaDraw = ursula
        ? ursulaDrawCount(humansCount, ursula.lore ?? 0, ursula.lore ?? 0)
        : 0;

    return (
        <Box sx={{ position: 'relative', width: '100%', height: '100dvh' }}>
            {/* Ursula's domain backdrop: dark purple gradient covering the top ~45% of the
                screen so it reads as her territory at a glance. Sits behind everything else
                (pointer-events disabled). Intensifies during her turn for additional menace. */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '45%',
                    background: ursula?.isActivePlayer
                        ? 'linear-gradient(180deg, rgba(80,10,100,0.55) 0%, rgba(40,0,60,0.35) 60%, rgba(0,0,0,0) 100%)'
                        : 'linear-gradient(180deg, rgba(60,10,80,0.35) 0%, rgba(30,0,45,0.18) 60%, rgba(0,0,0,0) 100%)',
                    pointerEvents: 'none',
                    transition: 'background .4s',
                    zIndex: 1,
                }}
            />
            {/* Corner brand label so the top reads as "Ursula's Domain" rather than generic opponent. */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '0.4rem',
                    left: '0.8rem',
                    fontSize: '0.6rem',
                    letterSpacing: '0.22em',
                    color: 'rgba(220, 180, 240, 0.7)',
                    fontWeight: 700,
                    pointerEvents: 'none',
                    zIndex: 55,
                    textShadow: '0 1px 4px rgba(0,0,0,0.7)',
                }}
            >
                ⚜ URSULA&apos;S DOMAIN
            </Box>

            <GameBoardDesktop {...props} />

            {/* Top-center banner for Ursula's threat track, draw count, and active-turn indicator. */}
            {ursula && (
                <UrsulaHeader
                    lore={ursula.lore ?? 0}
                    loreToWin={ursula.loreToWin ?? 40}
                    drawCount={ursulaDraw}
                    humansCount={humansCount}
                    isActive={!!ursula.isActivePlayer}
                />
            )}
            {/* Ally panel: horizontal strip positioned just below Ursula's zones (around 44%
                from top), sandwiched between Ursula's full-width opponent zone and the
                connected player's zone. Sits above the GameBoardDesktop MessageBoxCenter
                (which itself is at the vertical midline when a prompt is active). */}
            {allies.length > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '44%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'stretch',
                        gap: '0.5rem',
                        zIndex: 45,
                        padding: '0.4rem 0.6rem',
                        borderRadius: '0.6rem',
                        background: 'rgba(0, 0, 0, 0.55)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
                        backdropFilter: 'blur(6px)',
                        maxWidth: 'min(calc(100dvw - 4rem), 1100px)',
                        overflowX: 'auto',
                        pointerEvents: 'auto',
                        '&::before': {
                            content: '"ALLIES"',
                            position: 'absolute',
                            top: '-1.1rem',
                            left: '0.6rem',
                            fontSize: '0.65rem',
                            letterSpacing: '0.18em',
                            color: 'rgba(255, 255, 255, 0.55)',
                            fontWeight: 700,
                        },
                    }}
                >
                    {allies.map((ally) => (
                        <AllyMiniBoard key={ally.name} {...ally} />
                    ))}
                </Box>
            )}
        </Box>
    );
}
