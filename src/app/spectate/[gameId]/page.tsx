'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useUser } from '@/app/_contexts/User.context';
import { isAuthenticatedSession } from '@/lib/auth';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

type SpectateStatus = 'loading' | 'error';

function SpectatePage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status: sessionStatus } = useSession();
    const { user } = useUser();
    const [status, setStatus] = useState<SpectateStatus>('loading');
    const [errorMessage, setErrorMessage] = useState<string>('');
    const hasJoined = useRef<boolean>(false);

    const gameId = Array.isArray(params.gameId) ? params.gameId[0] : params.gameId;

    useEffect(() => {
        if (!gameId) {
            setErrorMessage('No game ID provided.');
            setStatus('error');
            return;
        }

        if (sessionStatus === 'loading') return;

        const join = async () => {
            if (hasJoined.current) return;
            hasJoined.current = true;
            try {
                const token = isAuthenticatedSession(session) ? session.jwtToken : undefined;
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_ROOT_URL}/spectate-game`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                            gameId,
                            user: user
                                ? { id: user.id, username: user.username }
                                : undefined,
                            ...(token ? { token } : {}),
                        }),
                    }
                );
                const data = await response.json();
                if (data.success) {
                    router.push(`/GameBoard?spectator=true&gameId=${gameId}`);
                } else {
                    setErrorMessage(data.message ?? 'Unable to join as spectator.');
                    setStatus('error');
                }
            } catch {
                setErrorMessage('Something went wrong. Please try again.');
                setStatus('error');
            }
        };

        join();
    }, [gameId, session, sessionStatus, user, router]);

    if (status === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-foreground">
                <p className="text-lg font-medium">Joining as spectator…</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-foreground">
            <p className="text-lg font-medium">Unable to join game</p>
            {errorMessage && (
                <p className="text-sm text-muted-foreground">{errorMessage}</p>
            )}
            <AppButton variant="secondary" onClick={() => router.push('/')}>
                Go home
            </AppButton>
        </div>
    );
}

export default SpectatePage;
