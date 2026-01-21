import React from 'react';
import { Avatar, AvatarProps } from '@mui/material';
import { roles_colors } from '@/app/_constants/constants';

export interface PlayerAvatarProps extends Omit<AvatarProps, 'src'> {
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
    : `/lorcana/avatar/profile-empty.webp`;
    
    const sizeValue = typeof size === 'number' ? `${size}px` : size;
    
    const combinedSx = {
        width: sizeValue,
        height: sizeValue,
        borderRadius: '50%',
        border: `${borderSize}px solid ${roles_colors[role as keyof typeof roles_colors]}`,
        ...sx,
    };

    return (
        <Avatar 
            src={avatarPath} 
            sx={combinedSx}
            {...otherProps}
        />
    );
};

export default PlayerAvatar;

