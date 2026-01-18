/**
 * Discord API utility functions for fetching guild member data
 */

const DISCORD_API_BASE = 'https://discord.com/api/v10';

export interface DiscordGuildMember {
    user?: {
        id: string;
        username: string;
        discriminator: string;
        avatar: string | null;
    };
    nick?: string | null;
    roles: string[];
    joined_at: string;
    premium_since?: string | null;
    deaf: boolean;
    mute: boolean;
    pending?: boolean;
    permissions?: string;
    communication_disabled_until?: string | null;
}

/**
 * Fetch guild member information for a specific guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token from NextAuth
 * @returns Guild member data or null if not a member
 */
export async function getGuildMember(
    guildId: string,
    accessToken: string
): Promise<DiscordGuildMember | null> {
    try {
        const response = await fetch(
            `${DISCORD_API_BASE}/users/@me/guilds/${guildId}/member`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        if (!response.ok) {
            if (response.status === 404) {
                // User is not a member of this guild
                return null;
            }
            throw new Error(`Discord API error: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching guild member:', error);
        throw error;
    }
}

/**
 * Check if user is a member of a specific guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token
 * @returns true if user is a member, false otherwise
 */
export async function isGuildMember(
    guildId: string,
    accessToken: string
): Promise<boolean> {
    const member = await getGuildMember(guildId, accessToken);
    return member !== null;
}

/**
 * Check if user has any of the specified roles in a guild
 * @param guildId - The Discord guild (server) ID
 * @param roleIds - Array of Discord role IDs to check
 * @param accessToken - The user's Discord access token
 * @returns true if user has any of the specified roles
 */
export async function hasAnyRole(
    guildId: string,
    roleIds: string[],
    accessToken: string
): Promise<boolean> {
    const member = await getGuildMember(guildId, accessToken);
    if (!member) return false;

    return roleIds.some(roleId => member.roles.includes(roleId));
}

/**
 * Check if user has all of the specified roles in a guild
 * @param guildId - The Discord guild (server) ID
 * @param roleIds - Array of Discord role IDs to check
 * @param accessToken - The user's Discord access token
 * @returns true if user has all of the specified roles
 */
export async function hasAllRoles(
    guildId: string,
    roleIds: string[],
    accessToken: string
): Promise<boolean> {
    const member = await getGuildMember(guildId, accessToken);
    if (!member) return false;

    return roleIds.every(roleId => member.roles.includes(roleId));
}

