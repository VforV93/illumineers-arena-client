import { useCallback, useMemo } from 'react';
import { useGame } from '@/app/_contexts/Game.context';

export function useClaimVictoryAction() {
    const { gameState, connectedPlayer, sendGameMessage, isSpectator } = useGame();

    const claimVictoryAvailable = gameState?.claimVictoryAvailable ?? false;
    const claimVictoryTargetPlayerId = gameState?.claimVictoryTargetPlayerId ?? null;
    const claimVictoryDeadline = gameState?.claimVictoryDeadline ?? null;

    const canClaimVictory = useMemo(
        () => !isSpectator && claimVictoryAvailable && claimVictoryTargetPlayerId !== connectedPlayer,
        [isSpectator, claimVictoryAvailable, claimVictoryTargetPlayerId, connectedPlayer]
    );

    const claimVictory = useCallback(() => {
        if (isSpectator) return;
        sendGameMessage(['claimVictory']);
    }, [isSpectator, sendGameMessage]);

    return { canClaimVictory, claimVictoryDeadline, claimVictory };
}
