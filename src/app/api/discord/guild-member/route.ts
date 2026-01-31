import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getGuildMember } from '@/lib/discord';
import { isDiscordSession } from '@/lib/auth';

/**
 * API endpoint to check guild membership
 * GET /api/discord/guild-member?guildId=YOUR_GUILD_ID
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        if (!isDiscordSession(session)) {
            return NextResponse.json(
                { error: 'No Discord access token found' },
                { status: 400 }
            );
        }

        // session is now DiscordSession: jwtToken and accessToken are typed as string
        const { accessToken } = session;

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

