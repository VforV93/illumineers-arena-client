'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useSpectateGameMutation } from '@/app/_hooks/queries/useSpectateGameMutation';

function SpectatePage() {
    const params = useParams();
    const router = useRouter();
    const { status: sessionStatus } = useSession();
    const { mutateAsync: spectateAsync } = useSpectateGameMutation();
    const [mutationError, setMutationError] = useState<string | null>(null);

    const gameId = Array.isArray(params.gameId) ? params.gameId[0] : params.gameId;
    const errorMessage = !gameId ? 'No game ID provided.' : mutationError;

    useEffect(() => {
        if (!gameId || sessionStatus === 'loading') {
            return;
        }

        let cancelled = false;
        setMutationError(null);

        void (async () => {
            try {
                await spectateAsync({ gameId });
                if (!cancelled) {
                    router.push(`/GameBoard?spectator=true&gameId=${gameId}`);
                }
            } catch (err) {
                if (!cancelled) {
                    setMutationError(err instanceof Error ? err.message : 'Unable to join as spectator.');
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [gameId, sessionStatus, spectateAsync, router]);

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
