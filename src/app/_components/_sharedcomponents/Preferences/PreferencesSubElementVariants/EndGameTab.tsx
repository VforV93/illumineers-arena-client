import * as React from 'react';
import { useGame } from '@/app/_contexts/Game.context';
import EndGameOptionsQuickMatch
    from '@/app/_components/_sharedcomponents/Preferences/_subComponents/EndGameOptionsQuickMatch';
import EndGameOptionsCustom from '../_subComponents/EndGameOptionsCustom';
import { MatchType, MatchmakingType } from '@/app/_constants/constants';

function EndGameTab() {
    // handle change based on what the match is.
    const { lobbyState } = useGame();
    const gameType = lobbyState?.gameType;
    const quickMatchType = gameType === MatchType.Quick || gameType === MatchmakingType.Ranked;

    return (
        <>
            {quickMatchType ? (
                <EndGameOptionsQuickMatch />
            ) : (
                <EndGameOptionsCustom />
            )}
        </>
    );
}
export default EndGameTab;
