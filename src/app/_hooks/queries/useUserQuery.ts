import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { getUserFromServer } from '@/app/_utils/DeckStorageUtils';
import { Preferences } from '@/app/_contexts/UserTypes';
import { USER_QUERY_KEYS } from '@/app/_utils/queryKeys';

interface UserData {
    id: string;
    username: string;
    showWelcomeMessage: boolean;
    preferences: Preferences;
}

/**
 * Hook to fetch user data from the server
 */
export const useUserQuery = () => {
    const { data: session, status } = useSession();

    return useQuery<UserData>({
        queryKey: USER_QUERY_KEYS.DETAIL,
        queryFn: async () => {
            const result = await getUserFromServer();
            return result;
        },
        enabled: status === 'authenticated' && !!session?.user?.userId,
        staleTime: 60 * 1000, // 1 minute - user data doesn't change often
    });
};

