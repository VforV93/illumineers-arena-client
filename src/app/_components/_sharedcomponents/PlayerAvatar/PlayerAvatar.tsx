import React from 'react';
import { Avatar, AvatarProps } from '@mui/material';
import { roles_colors } from '@/app/_constants/constants';

const FALLBACK_AVATAR = '/lorcana/avatar/profile-empty.webp';

export interface PlayerAvatarProps extends Omit<AvatarProps, 'src' | 'children'> {
    /**
     * Avatar path (e.g., '/common/1') or undefined for empty image avatar
     */
    avatar?: string;
    /**
     * Size of the avatar in pixels or CSS string (e.g., '3rem', '80px')
     * Defaults to 80px if not specified
     */
    size?: number | string;
    /**
     * Size of the border in pixels or CSS string (e.g., '3px', '8px')
     * Defaults to 3px if not specified
     */
    borderSize?: number | string;
    /**
     * Role of the player
     * Defaults to 'Common' if not specified
     */
    role?: string;
}

/**
 * Unified PlayerAvatar component for displaying player avatars across the application.
 * Handles avatar path generation and default/empty state.
 *
 * Uses a custom <img> as Avatar children (instead of Avatar's src) so onError works:
 * MUI Avatar's useLoaded hook preloads with new Image() and never renders the img when
 * it fails, so slotProps.img onError is never called. Rendering our own img gives
 * full control over the fallback.
 */
const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ 
    avatar,
    size = 80,
    borderSize = 4,
    role = 'Common',
    sx,
    ...otherProps 
}) => {
    const avatarPath = avatar
        ? `/lorcana/avatar/${avatar}.webp`
        : FALLBACK_AVATAR;
    
    const sizeValue = typeof size === 'number' ? `${size}px` : size;
    
    const combinedSx = {
        width: sizeValue,
        height: sizeValue,
        border: `${borderSize}px solid ${roles_colors[role as keyof typeof roles_colors]}`,
        ...sx,
    };

    return (
        <Avatar sx={combinedSx} {...otherProps}>
            <img
                src={avatarPath}
                alt=""
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    color: 'transparent',
                }}
                onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.includes('profile-empty.webp')) {
                        img.src = FALLBACK_AVATAR;
                    }
                }}
            />
        </Avatar>
    );
};

export default PlayerAvatar;

