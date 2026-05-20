'use client';

import React from 'react';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import { cn } from '@/lib/utils';
import { CDN_ENDPOINT_CATALOG } from '@/app/_utils/s3Utils';
import { getBotLocalAvatarPublicHref } from '@/app/_utils/botLocalAvatar';

const FALLBACK_AVATAR = '/lorcana/avatar/profile-empty.webp';

/** MUI-like sx shape for Gameboard compatibility (optional) */
export type PlayerAvatarSx = Record<string, React.CSSProperties | string | number>;

export interface PlayerAvatarProps {
    /**
     * Avatar path (e.g., '/common/1') or undefined for empty image avatar
     */
    avatar?: string;
    /**
     * Display name — with {@link Role.Bot}, selects a bundled portrait under `/lorcana/avatar/bot/`.
     */
    displayName?: string;
    /**
     * Size of the avatar in pixels or CSS string (e.g., '3rem', '80px')
     * Defaults to 80px if not specified
     */
    size?: number | string;
    /**
     * Size of the border in pixels or CSS string (e.g., '3px', '8px')
     * Defaults to 4px if not specified. Ignored when borderClassName is set.
     */
    borderSize?: number | string;
    /**
     * Role of the player
     * Defaults to 'Common' if not specified. Border color from role is ignored when borderClassName is set.
     */
    role?: Role;
    /**
     * Optional Tailwind (or custom) border classes; when set, overrides the default role-based border.
     */
    borderClassName?: string;
    className?: string;
    /**
     * Optional MUI-like sx prop for Gameboard compatibility; merged into the root style.
     */
    sx?: PlayerAvatarSx;
    'aria-label'?: string;
}

/**
 * Unified PlayerAvatar component for displaying player avatars across the application.
 * Handles avatar path generation and default/empty state. Uses a custom img with
 * onError fallback to show the empty avatar when the image fails to load.
 */
function flattenSx(sx: PlayerAvatarSx): React.CSSProperties {
    const out: React.CSSProperties = {};
    for (const key of Object.keys(sx)) {
        const v = sx[key];
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
            Object.assign(out, v);
        } else if (typeof v === 'string' || typeof v === 'number') {
            (out as any)[key] = v;
        }
    }
    return out;
}

const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
    avatar,
    displayName,
    size = 80,
    borderSize = 4,
    role = Role.Common,
    borderClassName,
    className,
    sx,
    ...rest
}) => {
    const catalogHref = avatar ? `${CDN_ENDPOINT_CATALOG}/${avatar}` : undefined;
    const botLocalHref =
        role === Role.Bot ? getBotLocalAvatarPublicHref(displayName ?? undefined) : undefined;
    const avatarPath = botLocalHref ?? catalogHref ?? FALLBACK_AVATAR;
    const sizeValue = typeof size === 'number' ? `${size}px` : size;
    const borderSizeValue = typeof borderSize === 'number' ? `${borderSize}px` : borderSize;
    const borderColor = roles_colors[role];

    const style: React.CSSProperties = {
        width: sizeValue,
        height: sizeValue,
    };
    if (!borderClassName) {
        style.border = `${borderSizeValue} solid ${borderColor}`;
    }
    if (sx) Object.assign(style, flattenSx(sx));

    return (
        <div
            className={cn('overflow-hidden rounded-full flex-shrink-0', borderClassName, className)}
            style={style}
            role="img"
            aria-label={rest['aria-label'] ?? 'Player avatar'}
        >
            <img
                src={avatarPath}
                alt=""
                className="w-full h-full object-cover text-transparent"
                onError={(e) => {
                    const img = e.currentTarget;
                    if (
                        catalogHref !== undefined &&
                        img.src.includes('/lorcana/avatar/bot') &&
                        !img.dataset.fallbackCatalog
                    ) {
                        img.dataset.fallbackCatalog = '1';
                        img.src = catalogHref;
                        return;
                    }
                    if (!img.src.includes('profile-empty.webp')) {
                        img.src = FALLBACK_AVATAR;
                    }
                }}
            />
        </div>
    );
};

export default PlayerAvatar;
