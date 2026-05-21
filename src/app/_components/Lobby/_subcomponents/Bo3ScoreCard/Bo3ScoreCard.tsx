import React from 'react';
import { useGame } from '@/app/_contexts/Game.context';
import { GamesToWinMode, IBo3SetEndResult } from '@/app/_constants/constants';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import LobbyReadyButtons from '@/app/_components/Lobby/_subcomponents/LobbyReadyButtons/LobbyReadyButtons';
import { sortPlayersConnectedFirst } from '@/app/_components/_sharedcomponents/Bo3/Bo3ScoreTable.styles';

interface IBo3ScoreCardProps {
    readyStatus: boolean;
    owner: boolean;
    showReadyButtons?: boolean;
}

const Bo3ScoreCard: React.FC<IBo3ScoreCardProps> = ({
    readyStatus,
    owner,
    showReadyButtons = true,
}) => {
    const { lobbyState, connectedPlayer } = useGame();

    const connectedUser = lobbyState?.users.find((u: ILobbyUserProps) => u.id === connectedPlayer);
    const opponentUser = lobbyState?.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer);

    const winHistory = lobbyState?.winHistory || null;
    const gamesToWinMode = winHistory?.gamesToWinMode || GamesToWinMode.BestOfOne;
    const winsPerPlayer: Record<string, number> = winHistory?.winsPerPlayer || {};
    const playerNames: Record<string, string> = winHistory?.playerNames || {};
    const currentGameNumber = winHistory?.currentGameNumber || 1;
    const setEndResult: IBo3SetEndResult | null = winHistory?.setEndResult || null;

    const isBo3Mode = gamesToWinMode === GamesToWinMode.BestOfThree;
    const isBo3SetComplete =
        isBo3Mode && (setEndResult !== null || Object.values(winsPerPlayer).some((wins) => wins >= 2));

    const getPlayerName = (playerId: string): string => {
        const user = lobbyState?.users?.find((u: ILobbyUserProps) => u.id === playerId);
        return user?.username || playerNames[playerId] || 'Opponent';
    };

    const sortedPlayerIds = Object.keys(winsPerPlayer).sort(sortPlayersConnectedFirst(connectedPlayer));

    const currentDeckName = connectedUser?.deck?.name || null;

    if (!isBo3Mode) {
        return null;
    }

    return (
        <div className="flex max-h-[45vh] flex-col gap-3 rounded-xl p-5 bg-black/50 backdrop-blur-[30px]">
            {!opponentUser ? (
                <div className="flex items-center justify-center px-4 py-6">
                    <p className="mt-1 text-base font-medium text-foreground">
                        Waiting for opponent to join...
                    </p>
                </div>
            ) : (
                <>
                    <p className="text-center text-xl font-semibold text-foreground">
                        Game {currentGameNumber} Setup
                    </p>

                    {showReadyButtons && (
                        <LobbyReadyButtons
                            readyStatus={readyStatus}
                            isOwner={owner}
                            hasDeck={!!(connectedUser && connectedUser.deck)}
                        />
                    )}

                    {currentDeckName && (
                        <div className="mt-3 text-sm text-muted-foreground">
                            <span>Your deck: </span>
                            <span className="font-semibold text-foreground">{currentDeckName}</span>
                        </div>
                    )}

                    <div className="mt-3 overflow-hidden rounded-md border border-border/60 bg-background/40">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border/60">
                                    <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Player
                                    </th>
                                    <th className="px-3 py-2 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Wins
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedPlayerIds.map((playerId) => {
                                    const wins = winsPerPlayer[playerId] || 0;
                                    const isCurrentPlayer = playerId === connectedPlayer;
                                    const displayName = getPlayerName(playerId);
                                    return (
                                        <tr key={playerId} className="border-b border-border/40 last:border-b-0">
                                            <td className="px-3 py-2 text-sm font-semibold text-foreground max-w-[8rem]">
                                                <span className="truncate block" title={displayName}>{displayName}</span>
                                                {isCurrentPlayer && ' (You)'}
                                            </td>
                                            <td className="px-3 py-2 text-center text-sm text-foreground">
                                                {wins}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {isBo3SetComplete && (
                        <p className="mt-3 text-sm font-medium text-amber-400">
                            Set complete!{' '}
                            {Object.entries(winsPerPlayer).find(([, wins]) => wins >= 2)?.[0] === connectedPlayer
                                ? 'You won the set!'
                                : 'Your opponent won the set.'}
                        </p>
                    )}
                </>
            )}
        </div>
    );
};

export default Bo3ScoreCard;

