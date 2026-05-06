'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useSpectateGameMutation } from '@/app/_hooks/queries/useSpectateGameMutation';

function SpectatePage() {
    const params = useParams();
    const router = useRouter();
    const { status: sessionStatus } = useSession();
    const { mutate: spectate } = useSpectateGameMutation();
    const [mutationError, setMutationError] = useState<string | null>(null);
    const hasJoined = useRef(false);

    const gameId = Array.isArray(params.gameId) ? params.gameId[0] : params.gameId;
    const errorMessage = !gameId ? 'No game ID provided.' : mutationError;

    useEffect(() => {
        if (!gameId || sessionStatus === 'loading' || hasJoined.current) return;
        hasJoined.current = true;
        spectate(gameId, {
            onSuccess: () => router.push(`/GameBoard?spectator=true&gameId=${gameId}`),
            onError: (err) => setMutationError(err.message),
        });
    }, [gameId, sessionStatus, spectate, router]);

    if (errorMessage === null) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-foreground">
                <p className="text-lg font-medium">Joining as spectator…</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-foreground">
            <p className="text-lg font-medium">Unable to join game</p>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
            <AppButton variant="secondary" onClick={() => router.push('/')}>
                Go home
            </AppButton>
        </div>
    );
}

export default SpectatePage;
