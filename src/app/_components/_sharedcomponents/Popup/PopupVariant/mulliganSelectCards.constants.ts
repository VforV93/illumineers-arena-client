import type { PopupData } from '@/app/_contexts/Popup.context';

export const MULLIGAN_SELECT_POPUP_TITLE = 'Mulligan Step';

export function isMulliganSelectPopup(popup: PopupData): boolean {
    if (popup.type !== 'select') return false;
    return popup.title === MULLIGAN_SELECT_POPUP_TITLE;
}

/** PopupShell overlay extras — heavy black tint with frosted blur on content behind. */
export const MULLIGAN_POPUP_OVERLAY_LAYOUT_CLASS = 'flex-col backdrop-blur-xl bg-black/10';

/** Inner wrapper around popup body — full bleed under Mulligan overlay. */
export const MULLIGAN_POPUP_BODY_WRAPPER_CLASS =
    'flex flex-col overflow-hidden !p-0 sm:!p-0 h-full min-h-0 flex-1 max-h-[100dvh]';
