'use client';
import React from 'react';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { Role } from '@/app/_utils/roleUtils';
import { useMatchFoundCountdown } from '@/app/_hooks/useMatchFoundCountdown';
import { useUser } from '@/app/_contexts/User.context';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import { MatchmakingType } from '@/app/_constants/constants';
import { RankTier } from '@/app/_constants/rankingTypes';

interface MatchFoundOverlayProps {
    matchData: {
        users: ILobbyUserProps[];
        matchingCountdownText: string;
        gameType?: string;
    };
    accepted?: boolean;
    onAccept: () => void;
    onDecline: () => void;
}

/** Seconds to wait in the accepted state before showing a cancel escape. */
const POST_ACCEPT_ESCAPE_SECONDS = 15;

const MatchFoundOverlay: React.FC<MatchFoundOverlayProps> = ({
    matchData,
    accepted = false,
    onAccept,
    onDecline,
}) => {
    const { user } = useUser();
    const [showPostAcceptCancel, setShowPostAcceptCancel] = React.useState(false);

    React.useEffect(() => {
        if (!accepted) {
            setShowPostAcceptCancel(false);
            return;
        }
        const timer = setTimeout(
            () => setShowPostAcceptCancel(true),
            POST_ACCEPT_ESCAPE_SECONDS * 1000
        );
        return () => clearTimeout(timer);
    }, [accepted]);

    const { countdownNumber } = useMatchFoundCountdown({
        countdownText: matchData.matchingCountdownText,
        accepted,
        onCountdownElapsed: onAccept,
    });

    const connectedUser = matchData.users.find(
        (u) => u.id === user?.id
    );
    const opponentUser = matchData.users.find(
        (u) => u.id !== user?.id
    );

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="relative w-full max-w-md mx-4 rounded-2xl border border-amber-400/30 bg-slate-900/95 p-6 shadow-[0_0_40px_rgba(251,191,36,0.15)] flex flex-col items-center gap-5">
                {/* Title */}
                <h2 className="font-barlow font-extrabold text-[1.8em] text-center text-foreground tracking-[0.18em] uppercase">
                    Match found!
                </h2>

                <p className="font-barlow text-sm text-amber-300 tracking-wider uppercase">
                    {matchData.matchingCountdownText}
                </p>

                {/* Opponent info */}
                <div className="flex flex-col items-center gap-3">
                    <div className="relative inline-block">
                        <PlayerAvatar
                            avatar={opponentUser?.avatar}
                            size={96}
                            role={opponentUser?.role ?? Role.Common}
                        />
                        {matchData.gameType === MatchmakingType.Ranked && opponentUser?.rankedLobbySnapshot != null && (
                            <div className="absolute -bottom-4 -right-3">
                                <TierBadge
                                    tier={opponentUser.rankedLobbySnapshot.tier}
                                    subTier={opponentUser.rankedLobbySnapshot.subTier}
                                    size="lg"
                                    rank={
                                        opponentUser.rankedLobbySnapshot.masterRank != null ||
                                        opponentUser.rankedLobbySnapshot.tier === RankTier.MasterIllumineer
                                            ? (opponentUser.rankedLobbySnapshot.masterRank ?? undefined)
                                            : undefined
                                    }
                                />
                            </div>
                        )}
                    </div>
                    <span title={opponentUser?.username ?? 'Opponent'} className="font-barlow font-semibold text-lg text-foreground max-w-[12rem] truncate block">
                        {opponentUser?.username ?? 'Opponent'}
                    </span>
                </div>

                {/* Your info (smaller) */}
                {connectedUser && (
                    <div className="flex items-center gap-2 opacity-70">
                        <PlayerAvatar
                            avatar={connectedUser.avatar}
                            size={36}
                            role={connectedUser.role ?? Role.Common}
                            borderSize={2}
                        />
                        <span title={connectedUser.username} className="font-barlow text-sm text-foreground max-w-[10rem] truncate inline-block align-bottom">
                            {connectedUser.username}
                            <span className="ml-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                                You
                            </span>
                        </span>
                    </div>
                )}

                {/* Actions */}
                {accepted ? (
                    <div className="flex flex-col items-center gap-3">
                        <p className="text-sm text-amber-300 font-semibold tracking-wide uppercase">
                            Waiting for opponent…
                        </p>
                        {showPostAcceptCancel && (
                            <button
                                onClick={onDecline}
                                className="rounded-lg border border-border bg-slate-800 px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-slate-700 cursor-pointer"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex gap-3 w-full mt-1">
                        <button
                            onClick={onDecline}
                            className="flex-1 rounded-lg border border-border bg-slate-800 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-slate-700 cursor-pointer"
                        >
                            Decline
                        </button>
                        <button
                            onClick={onAccept}
                            className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-amber-400 cursor-pointer"
                        >
                            Accept{countdownNumber !== null ? ` (${countdownNumber}s)` : ''}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatchFoundOverlay;
