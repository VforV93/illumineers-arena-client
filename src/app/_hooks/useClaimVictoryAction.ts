import { useCallback, useMemo } from 'react';
import { useGame } from '@/app/_contexts/Game.context';

export function useClaimVictoryAction() {
    const { gameState, connectedPlayer, sendGameMessage } = useGame();

    const claimVictoryAvailable = gameState?.claimVictoryAvailable ?? false;
    const claimVictoryTargetPlayerId = gameState?.claimVictoryTargetPlayerId ?? null;
    const claimVictoryDeadline = gameState?.claimVictoryDeadline ?? null;

    const canClaimVictory = useMemo(
        () => claimVictoryAvailable && claimVictoryTargetPlayerId !== connectedPlayer,
        [claimVictoryAvailable, claimVictoryTargetPlayerId, connectedPlayer]
    );

    const claimVictory = useCallback(() => {
        sendGameMessage(['claimVictory']);
    }, [sendGameMessage]);

    return { canClaimVictory, claimVictoryDeadline, claimVictory };
}
