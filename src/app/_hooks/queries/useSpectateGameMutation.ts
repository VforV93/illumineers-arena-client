import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { isAuthenticatedSession } from '@/lib/auth';

interface SpectateGameResponse {
    success: boolean;
    message?: string;
}

/**
 * Mutation hook that POSTs to /spectate-game.
 * Throws on non-success so callers can rely on onError / isError.
 */
export const useSpectateGameMutation = () => {
    const { data: session } = useSession();
    const { user } = useUser();

    return useMutation<SpectateGameResponse, Error, string>({
        mutationFn: async (gameId: string) => {
            const token = isAuthenticatedSession(session) ? session.jwtToken : undefined;
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_ROOT_URL}/spectate-game`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        gameId,
                        user: user ? { id: user.id, username: user.username } : undefined,
                        ...(token ? { token } : {}),
                    }),
                }
            );
            const data: SpectateGameResponse = await response.json();
            if (!data.success) {
                throw new Error(data.message ?? 'Unable to join as spectator.');
            }
            return data;
        },
    });
};
