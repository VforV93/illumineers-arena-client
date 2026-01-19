import React from 'react';
import { Avatar, AvatarProps } from '@mui/material';

const roles_colors = {
    'Common': 'rgba(255, 255, 255, 0.5)',
    'Enchanted': 'rgba(30, 143, 255, 0.7)',
    'Legendary': 'rgba(255, 217, 0, 0.7)',
    'Iconic': 'rgba(255, 20, 147, 0.7)',
    'Super mod': 'rgba(255, 255, 255, 1)',
}

export interface PlayerAvatarProps extends Omit<AvatarProps, 'src'> {
    /**
     * Avatar number (1-12) or undefined for empty/default avatar
     */
    avatar?: number;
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
    const avatarPath = `/lorcana/avatar/profile-${avatar ?? 'empty'}.webp`;
    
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

