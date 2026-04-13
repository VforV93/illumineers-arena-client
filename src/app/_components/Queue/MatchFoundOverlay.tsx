'use client';
import React, { useEffect, useRef } from 'react';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { ILobbyUserProps } from '@/app/_components/Lobby/LobbyTypes';
import { Role } from '@/app/_utils/roleUtils';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import { useUser } from '@/app/_contexts/User.context';

interface MatchFoundOverlayProps {
    matchData: {
        users: ILobbyUserProps[];
        matchingCountdownText: string;
    };
    accepted?: boolean;
    onAccept: () => void;
    onDecline: () => void;
}

const MatchFoundOverlay: React.FC<MatchFoundOverlayProps> = ({
    matchData,
    accepted = false,
    onAccept,
    onDecline,
}) => {
    const { user } = useUser();
    const { playFoundOpponentSound } = useSoundHandler();
    const hasPlayedSoundRef = useRef(false);

    // Extract the number from server countdown text (e.g. "Starting in 5" → 5)
    const countdownNumber = (() => {
        const match = matchData.matchingCountdownText.match(/(\d+)/);
        return match ? parseInt(match[1], 10) : null;
    })();

    const connectedUser = matchData.users.find(
        (u) => u.id === user?.id
    );
    const opponentUser = matchData.users.find(
        (u) => u.id !== user?.id
    );

    useEffect(() => {
        if (!hasPlayedSoundRef.current) {
            playFoundOpponentSound();
            hasPlayedSoundRef.current = true;
        }
    }, [playFoundOpponentSound]);

    // Auto-accept when server countdown reaches 0
    useEffect(() => {
        if (countdownNumber !== null && countdownNumber <= 0) {
            onAccept();
        }
    }, [countdownNumber, onAccept]);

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
                    <PlayerAvatar
                        avatar={opponentUser?.avatar}
                        size={96}
                        role={(opponentUser?.role as Role) ?? Role.Common}
                    />
                    <div className="flex items-center gap-2">
                        <span className="font-barlow font-semibold text-lg text-foreground">
                            {opponentUser?.username ?? 'Opponent'}
                        </span>
                    </div>
                </div>

                {/* Your info (smaller) */}
                {connectedUser && (
                    <div className="flex items-center gap-2 opacity-70">
                        <PlayerAvatar
                            avatar={connectedUser.avatar}
                            size={36}
                            role={(connectedUser.role as Role) ?? Role.Common}
                            borderSize={2}
                        />
                        <span className="font-barlow text-sm text-foreground">
                            {connectedUser.username}
                            <span className="ml-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                                You
                            </span>
                        </span>
                    </div>
                )}

                {/* Actions */}
                {accepted ? (
                    <p className="text-sm text-amber-300 font-semibold tracking-wide uppercase">
                        Waiting for opponent…
                    </p>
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
                            Enter Game{countdownNumber !== null ? ` (${countdownNumber}s)` : ''}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatchFoundOverlay;
