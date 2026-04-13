import { useSession } from "next-auth/react";
import { useUser } from "@/app/_contexts/User.context";

/**
 * Returns true when the current user has an active session and is marked
 * as authenticated by the user context.
 * Centralises the repeated `!!session?.user?.userId && !!user?.authenticated`
 * check used across query hooks.
 */
export function useIsAuthenticated(): boolean {
    const { user } = useUser();
    const { data: session } = useSession();
    return !!session?.user?.userId && !!user?.authenticated;
}
