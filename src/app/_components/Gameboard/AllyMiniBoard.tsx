'use client';

import { Box, Typography } from '@mui/material';
import Image from 'next/image';

/**
 * Compact read-only view of an ally's board for the DeepTrouble co-op layout.
 *
 * Renders: avatar, name, lore-to-go pill, in-play character count, hand count.
 * Clicking dispatches `onFocus` so the parent can swap which ally is "focused"
 * in the main detail panel.
 *
 * This is intentionally minimal for the first iteration; richer mini-boards
 * (showing actual characters, inkwell, items) can be layered in later by
 * composing existing zone components in their compact variants.
 */
export interface IAllyMiniBoardProps {
    name: string;
    avatarUrl?: string;
    lore: number;
    loreToWin: number;
    handCount: number;
    deckCount: number;
    inPlayCount: number;
    isActive?: boolean;
    isFocused?: boolean;
    isSelf?: boolean;
    onFocus?: () => void;
}

export default function AllyMiniBoard(props: IAllyMiniBoardProps) {
    const {
        name, avatarUrl, lore, loreToWin, handCount, deckCount, inPlayCount,
        isActive, isFocused, isSelf, onFocus,
    } = props;

    return (
        <Box
            onClick={onFocus}
            sx={{
                cursor: onFocus ? 'pointer' : 'default',
                padding: '0.5rem',
                border: isFocused ? '2px solid var(--primary, #6cf)' : '2px solid transparent',
                background: isActive ? 'rgba(100,150,255,0.10)' : 'rgba(0,0,0,0.35)',
                borderRadius: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                minWidth: 140,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {avatarUrl && (
                    <Box sx={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                        <Image src={avatarUrl} alt={name} width={28} height={28} />
                    </Box>
                )}
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff', lineHeight: 1.1 }}>
                    {isSelf ? `${name} (you)` : name}
                </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#ddd' }}>
                <span title="Lore">⚜ {lore}/{loreToWin}</span>
                <span title="Cards in hand">✋ {handCount}</span>
                <span title="Cards in deck">📚 {deckCount}</span>
                <span title="In play">⚔ {inPlayCount}</span>
            </Box>
        </Box>
    );
}
