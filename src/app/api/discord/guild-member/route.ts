import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getGuildMember } from '@/lib/discord';

/**
 * API endpoint to check guild membership
 * GET /api/discord/guild-member?guildId=YOUR_GUILD_ID
 */
export async function GET(request: NextRequest) {
    try {
        // Get the user's session
        const session = await getServerSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Get the access token from the session
        // Note: You may need to add accessToken to your session type
        const accessToken = (session as unknown as { accessToken: string }).accessToken;

        if (!accessToken) {
            return NextResponse.json(
                { error: 'No Discord access token found' },
                { status: 400 }
            );
        }

        // Get guildId from query params
        const { searchParams } = new URL(request.url);
        const guildId = searchParams.get('guildId');

        if (!guildId) {
            return NextResponse.json(
                { error: 'Guild ID is required' },
                { status: 400 }
            );
        }

        // Fetch guild member data
        const memberData = await getGuildMember(guildId, accessToken);

        if (!memberData) {
            return NextResponse.json(
                { isMember: false, message: 'User is not a member of this guild' },
                { status: 200 }
            );
        }

        return NextResponse.json({
            isMember: true,
            memberData: {
                user: memberData.user,
                nick: memberData.nick,
                roles: memberData.roles,
                joinedAt: memberData.joined_at,
                premiumSince: memberData.premium_since,
            },
        });
    } catch (error) {
        console.error('Error checking guild membership:', error);
        return NextResponse.json(
            { error: 'Failed to check guild membership' },
            { status: 500 }
        );
    }
}

