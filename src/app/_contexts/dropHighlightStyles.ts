import { IN_PLAY_EXERTED_CHARACTER_ROTATE_DEG } from '@/app/_constants/constants';

/**
 * Inset-only drop target visuals so highlights stay inside the element box.
 * Use with react-dnd `showDropHighlight` / `isOver && canDrop` states.
 */

export const DROP_HIGHLIGHT_INSET_BOX_SHADOW_GREEN =
    'inset 0 0 0 2px var(--selection-green), inset 0 0 14px rgba(114, 249, 121, 0.22)';

export const DROP_HIGHLIGHT_INSET_BOX_SHADOW_RED =
    'inset 0 0 0 2px var(--selection-red), inset 0 0 14px rgba(255, 80, 80, 0.2)';

/** When a 2px green border already indicates the drop zone, add only inner glow. */
export const DROP_HIGHLIGHT_INSET_INNER_GLOW_GREEN = 'inset 0 0 14px rgba(114, 249, 121, 0.28)';

/**
 * Location cards are full-bleed: inset `box-shadow` on the wrapper paints under the art.
 * Use a ::after overlay (see `locationDropTargetHighlightSx`) so the frame sits above the card.
 */
export const DROP_HIGHLIGHT_LOCATION_OVERLAY_GREEN =
    'inset 0 0 0 3px var(--selection-green), inset 0 0 28px rgba(114, 249, 121, 0.55)';

export const DROP_HIGHLIGHT_LOCATION_OVERLAY_RED =
    'inset 0 0 0 3px var(--selection-red), inset 0 0 28px rgba(255, 80, 80, 0.5)';

/** Above GameCard internal z-index (≤10). */
const DROP_TARGET_OVERLAY_Z = 20;

export function locationDropTargetHighlightSx(isOpponent: boolean): Record<string, unknown> {
    return {
        position: 'relative',
        borderRadius: '0.5rem',
        '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            boxShadow: isOpponent ? DROP_HIGHLIGHT_LOCATION_OVERLAY_RED : DROP_HIGHLIGHT_LOCATION_OVERLAY_GREEN,
            pointerEvents: 'none',
            zIndex: DROP_TARGET_OVERLAY_Z,
        },
    };
}

/**
 * Character cards use the same full-bleed layout as locations; exerted cards are rotated in GameCard,
 * so the overlay must use the same rotation or the drop frame looks axis-aligned vs the art.
 */
export function characterDropTargetHighlightSx(
    isOpponent: boolean,
    exertedInPlayRotation: boolean,
): Record<string, unknown> {
    return {
        position: 'relative',
        borderRadius: '0.5rem',
        '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            boxShadow: isOpponent ? DROP_HIGHLIGHT_LOCATION_OVERLAY_RED : DROP_HIGHLIGHT_LOCATION_OVERLAY_GREEN,
            pointerEvents: 'none',
            zIndex: DROP_TARGET_OVERLAY_Z,
            ...(exertedInPlayRotation && {
                transform: `rotate(${IN_PLAY_EXERTED_CHARACTER_ROTATE_DEG}deg)`,
                transformOrigin: 'center center',
            }),
        },
    };
}
