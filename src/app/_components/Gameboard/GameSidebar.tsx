'use client';

import GameSidebarDesktop from './_gameSidebar/GameSidebarDesktop';
import GameSidebarMobile from './_gameSidebar/GameSidebarMobile';
import type { IPassButtonProps } from './_gameSidebar/GameSidebarShared';

export type { IPassButtonProps };

export interface GameSidebarProps {
    open: boolean;
    setIsFocused?: (focused: boolean) => void;
    preferenceToggle?: () => void;
    /** Mobile: two bars (top = opponent, bottom = player) + overlay. open = overlay visible */
    isMobile?: boolean;
    /** Mobile: which bar to render ('top' = opponent, 'bottom' = player). Overlay only when position='top' and open */
    mobileBarPosition?: 'top' | 'bottom';
    /** Toggle open/close (expand button and overlay close) */
    onToggle?: () => void;
    playerLore?: number;
    opponentLore?: number;
    /** Compact (tablet): use Desktop sidebar in compact (narrow) mode; expand shows full sidebar */
    isCompact?: boolean;
    /** When provided, show close button in header (e.g. when sidebar is overlay) */
    onRequestClose?: () => void;
    /** Mobile: hide player names in the compact bars; tap avatar to open a popover with the name */
    hideMobilePlayerNames?: boolean;
    /** Tablet compact: full-screen chat overlay visibility — used to gate tray keyboard shortcuts. */
    onCompactChatOverlayOpenChange?: (open: boolean) => void;
}

export default function GameSidebar({
    open,
    setIsFocused,
    preferenceToggle,
    isMobile,
    mobileBarPosition = 'bottom',
    onToggle,
    playerLore = 0,
    opponentLore = 0,
    isCompact = false,
    onRequestClose,
    hideMobilePlayerNames = false,
    onCompactChatOverlayOpenChange,
}: GameSidebarProps) {
    if (isMobile) {
        return (
            <GameSidebarMobile
                open={open}
                mobileBarPosition={mobileBarPosition!}
                onToggle={onToggle!}
                setIsFocused={setIsFocused}
                preferenceToggle={preferenceToggle}
                playerLore={playerLore}
                opponentLore={opponentLore}
                hidePlayerNames={hideMobilePlayerNames}
            />
        );
    }

    return (
        <GameSidebarDesktop
            open={open}
            setIsFocused={setIsFocused}
            preferenceToggle={preferenceToggle}
            onRequestClose={onRequestClose}
            playerLore={playerLore}
            opponentLore={opponentLore}
            initialCompact={isCompact}
            onCompactChatOverlayOpenChange={onCompactChatOverlayOpenChange}
        />
    );
}
