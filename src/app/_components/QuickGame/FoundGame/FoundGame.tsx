'use client';
import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Card } from '@/app/_components/ui/card';
import { useGame } from '@/app/_contexts/Game.context';
import { ILobbyUserProps, IRankedLobbyUserSnapshot } from '@/app/_components/Lobby/LobbyTypes';
import { usePathname, useRouter } from 'next/navigation'
import { useMatchFoundCountdown } from '@/app/_hooks/useMatchFoundCountdown';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { Role, roles_colors } from '@/app/_utils/roleUtils';
import TierBadge from '@/app/_components/_sharedcomponents/TierBadge/TierBadge';
import { MatchmakingType } from '@/app/_constants/constants';
import { RankTier } from '@/app/_constants/rankingTypes';


const getRoleStyle = (role?: Role) => {
    const baseColor = role ? roles_colors[role] : 'rgba(15, 23, 42, 0.9)'; // slate-900-ish fallback

    return {
        backgroundColor: baseColor,
    };
};

interface FoundGameProps {
    onDecline?: () => void;
}

const PORTRAIT_MEDIA_QUERY = '(orientation: portrait)';

function subscribePortraitOrientation(onStoreChange: () => void): () => void {
    const mq = window.matchMedia(PORTRAIT_MEDIA_QUERY);
    mq.addEventListener('change', onStoreChange);
    return () => mq.removeEventListener('change', onStoreChange);
}

function getPortraitOrientationSnapshot(): boolean {
    return window.matchMedia(PORTRAIT_MEDIA_QUERY).matches;
}

function getPortraitOrientationServerSnapshot(): boolean {
    return false;
}

const FoundGame: React.FC<FoundGameProps> = ({ onDecline }) => {
    const { lobbyState, connectedPlayer, gameState, sendMessage } = useGame();
    const connectedUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id === connectedPlayer) : null;
    const opponentUser = lobbyState ? lobbyState.users.find((u: ILobbyUserProps) => u.id !== connectedPlayer) : null;

    const titleOpponent = opponentUser ? opponentUser.username : null;
    const router = useRouter();
    const pathname = usePathname();
    const [startAnimation, setStartAnimation] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const isPortrait = useSyncExternalStore(
        subscribePortraitOrientation,
        getPortraitOrientationSnapshot,
        getPortraitOrientationServerSnapshot
    );
    const countdownText = lobbyState?.matchingCountdownText ?? 'Connecting...';
    const acceptSentRef = useRef(false);

    const acceptMatch = useCallback(() => {
        if (acceptSentRef.current) return;
        acceptSentRef.current = true;
        sendMessage('matchmakingAccept');
        setAccepted(true);
    }, [sendMessage]);

    const { countdownNumber } = useMatchFoundCountdown({
        countdownText,
        accepted,
        onCountdownElapsed: acceptMatch,
    });

    useEffect(() => {
        if (gameState) {
            router.push('/GameBoard');
        } else {
            router.push(pathname);
        }
    }, [router, pathname, gameState, lobbyState]);

    useEffect(() => {
        const timer = setTimeout(() => setStartAnimation(true), 50);
        return () => clearTimeout(timer);
    }, []);

    const handleAccept = acceptMatch;

    const isRanked = lobbyState?.gameType === MatchmakingType.Ranked;

    const renderTierBadge = (snapshot: IRankedLobbyUserSnapshot | undefined) => {
        if (!isRanked || snapshot == null) return null;
        return (
            <TierBadge
                tier={snapshot.tier}
                subTier={snapshot.subTier}
                size="lg"
                rank={
                    snapshot.masterRank != null || snapshot.tier === RankTier.MasterIllumineer
                        ? (snapshot.masterRank ?? undefined)
                        : undefined
                }
            />
        );
    };

    const renderPlayerPlate = (
        username: string | null | undefined,
        alignment: 'left' | 'right' | 'center',
        variant: 'left' | 'right' | 'center',
        isYou?: boolean,
        role?: Role,
        plateWrapperClassName = 'mt-3'
    ) => {
        const { backgroundColor } = getRoleStyle(role);
        const baseNamePlateClasses =
            'relative flex items-center py-1.5 bg-slate-900/90 min-h-[2.15rem] shadow-[0_0_18px_rgba(251,191,36,0.35)]';

        const alignmentClasses =
            alignment === 'left'
                ? 'pl-3 pr-9 justify-start'
                : alignment === 'right'
                    ? 'pr-3 pl-9 justify-end'
                    : 'px-4 justify-center';

        const clipPathStyle =
            variant === 'left'
                ? { clipPath: 'polygon(0 0, 0 100%, calc(100% - 3.25rem) 100%, 100% 0%, calc(100% - 3.25rem) 0)' }
                : variant === 'right'
                    ? { clipPath: 'polygon(0 100%, 3.25rem 0, 100% 0, 100% 100%, 3.25rem 100%)' }
                    : null;

        const usernameTextClass =
            role === Role.Common
                ? 'text-black'
                : 'text-white'

        return (
            <div className={`w-full ${plateWrapperClassName}`}>
                <div
                    className={`${baseNamePlateClasses} ${alignmentClasses}`}
                    style={{ ...clipPathStyle, backgroundColor }}
                >
                    <span
                        className={`font-barlow font-semibold text-[1.1em] whitespace-nowrap max-w-[15rem] truncate ${usernameTextClass}`}
                    >
                        {username ?? 'Opponent'}
                    </span>
                    {isYou && (
                        <span
                            className={`ml-2 text-xs font-semibold uppercase tracking-[0.16em] ${
                                role === Role.Legendary ? 'text-slate-800' : 'text-amber-300'
                            }`}
                        >
                            You
                        </span>
                    )}
                </div>
            </div>
        );
    };

    const buildAvatarPath = (avatar?: string) => {
        if (!avatar) return undefined;
        return avatar.startsWith('http') ? avatar : `/lorcana/avatar/${avatar}.webp`;
        // return `/lorcana/avatar/${avatar}.webp`;
    };

    const renderLandscapeLayout = () => {
        const leftAvatarPath = buildAvatarPath(connectedUser?.avatar);
        const rightAvatarPath = buildAvatarPath(opponentUser?.avatar);

        return (
            <div className="relative flex w-full h-[13.5rem] md:h-[14.5rem] overflow-hidden">
                {/* Overall decorative background glow */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(15,23,42,0.9),transparent_65%)] opacity-80 z-0" />

                {/* Left half: your avatar as full background */}
                <div
                    className={`relative flex flex-col justify-end items-start h-full w-1/2 pr-4 md:pr-6 pb-4 z-10 overflow-hidden transition-transform transition-opacity duration-700 ease-out ${startAnimation ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}
                >
                    {leftAvatarPath && (
                        <>
                            <div
                                className="absolute inset-0 -z-20"
                                style={{
                                    backgroundImage: `url(${leftAvatarPath})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    filter: 'blur(6px)',
                                    transform: 'scale(1.05)',
                                }}
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                        </>
                    )}

                    <div className="relative flex w-full flex-col items-start gap-2">
                        <div className="pl-4 md:pl-6">
                            <div className="relative inline-block">
                                <PlayerAvatar
                                    avatar={connectedUser?.avatar}
                                    size={112}
                                    role={connectedUser?.role}
                                />
                                {connectedUser?.rankedLobbySnapshot && (
                                    <div className="absolute -bottom-4 -right-3">
                                        {renderTierBadge(connectedUser.rankedLobbySnapshot)}
                                    </div>
                                )}
                            </div>
                        </div>
                        {renderPlayerPlate(connectedUser?.username, 'left', 'left', true, connectedUser?.role)}
                    </div>
                </div>

                {/* Right half: opponent avatar as full background */}
                <div
                    className={`relative flex flex-col justify-end items-end h-full w-1/2 pl-4 md:pl-6 pb-4 z-10 overflow-hidden transition-transform transition-opacity duration-700 ease-out ${startAnimation ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
                >
                    {rightAvatarPath && (
                        <>
                            <div
                                className="absolute inset-0 -z-20"
                                style={{
                                    backgroundImage: `url(${rightAvatarPath})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    filter: 'blur(6px)',
                                    transform: 'scale(1.05)',
                                }}
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-l from-black/70 via-black/40 to-transparent" />
                        </>
                    )}

                    <div className="relative flex w-full flex-col items-end gap-2">
                        <div className="pr-4 md:pr-6">
                            <div className="relative inline-block">
                                <PlayerAvatar
                                    avatar={opponentUser?.avatar}
                                    size={112}
                                    role={opponentUser?.role}
                                />
                                {opponentUser?.rankedLobbySnapshot && (
                                    <div className="absolute -bottom-4 -right-3">
                                        {renderTierBadge(opponentUser.rankedLobbySnapshot)}
                                    </div>
                                )}
                            </div>
                        </div>
                        {renderPlayerPlate(titleOpponent, 'right', 'right', false, opponentUser?.role)}
                    </div>
                </div>

                {/* Central energy beam + VS badge */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-30">
                    {/* Vertical core beam */}
                    {/* <div className="absolute inset-y-4 left-1/2 w-[4px] md:w-[6px] -translate-x-1/2 bg-gradient-to-b from-transparent via-amber-300/80 to-transparent blur-sm opacity-90" /> */}

                    {/* Diagonal streaks
                    <div className="absolute h-[140%] w-px left-1/2 -translate-x-[12px] rotate-[-18deg] bg-gradient-to-b from-transparent via-amber-400/70 to-transparent blur-[2px] opacity-80" />
                    <div className="absolute h-[140%] w-px left-1/2 translate-x-[12px] rotate-[18deg] bg-gradient-to-b from-transparent via-amber-400/70 to-transparent blur-[2px] opacity-80" /> */}

                    {/* VS badge */}
                    <div className="relative flex items-center justify-center">
                        <div className="relative flex items-center justify-center w-28 h-28 md:w-32 md:h-32 rounded-[1.75rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.55)_48%,transparent_72%)]">
                            <span className="relative font-barlow font-extrabold text-[2.7em] md:text-[3em] tracking-[0.26em] uppercase text-amber-300">
                                VS
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderPortraitLayout = () => {
        const topAvatarPath = buildAvatarPath(connectedUser?.avatar);
        const bottomAvatarPath = buildAvatarPath(opponentUser?.avatar);

        return (
            <div className="relative w-full min-h-[28rem] h-[min(48dvh,29rem)] sm:min-h-[26rem]">
                {/* Overall decorative background glow */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,0.9),transparent_65%)] opacity-80 z-0" />

                {/* Top half: blurred avatar background (50% height) */}
                <div
                    className={`absolute top-0 left-0 right-0 h-1/2 z-10 overflow-hidden transition-transform transition-opacity duration-700 ease-out ${startAnimation ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'
                        }`}
                >
                    {topAvatarPath && (
                        <>
                            <div
                                className="absolute inset-0 -z-20"
                                style={{
                                    backgroundImage: `url(${topAvatarPath})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    filter: 'blur(6px)',
                                    transform: 'scale(1.05)',
                                }}
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/90 via-black/70 to-transparent" />
                        </>
                    )}
                    <div className="relative z-10 flex h-full w-full flex-col items-center justify-start gap-2 pb-2">
                        {renderPlayerPlate(
                            connectedUser?.username,
                            'center',
                            'center',
                            true,
                            connectedUser?.role,
                            'mt-0 mb-0'
                        )}
                        <div className="relative inline-block shrink-0">
                            <PlayerAvatar
                                avatar={connectedUser?.avatar}
                                size={112}
                                role={connectedUser?.role}
                            />
                            {connectedUser?.rankedLobbySnapshot && (
                                <div className="absolute -bottom-2 -right-2">
                                    {renderTierBadge(connectedUser.rankedLobbySnapshot)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom half: blurred avatar background (50% height) */}
                <div
                    className={`absolute bottom-0 left-0 right-0 h-1/2 z-10 overflow-hidden transition-transform transition-opacity duration-700 ease-out ${startAnimation ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'
                        }`}
                >
                    {bottomAvatarPath && (
                        <>
                            <div
                                className="absolute inset-0 -z-20"
                                style={{
                                    backgroundImage: `url(${bottomAvatarPath})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                    filter: 'blur(6px)',
                                    transform: 'scale(1.05)',
                                }}
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/70 to-transparent" />
                        </>
                    )}
                    <div className="relative z-10 flex h-full w-full flex-col items-center justify-end gap-2 pt-2">
                        <div className="relative inline-block shrink-0">
                            <PlayerAvatar
                                avatar={opponentUser?.avatar}
                                size={112}
                                role={opponentUser?.role}
                            />
                            {opponentUser?.rankedLobbySnapshot && (
                                <div className="absolute -bottom-2 -right-2">
                                    {renderTierBadge(opponentUser.rankedLobbySnapshot)}
                                </div>
                            )}
                        </div>
                        {renderPlayerPlate(
                            titleOpponent,
                            'center',
                            'center',
                            false,
                            opponentUser?.role,
                            'mt-0 mb-0'
                        )}
                    </div>
                </div>

                {/* VS centered on the seam between halves — same style as landscape */}
                <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                    <div className="relative flex items-center justify-center">
                        <div className="relative flex items-center justify-center w-28 h-28 md:w-32 md:h-32 rounded-[1.75rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.55)_48%,transparent_72%)]">
                            <span className="relative font-barlow font-extrabold text-[2.7em] md:text-[3em] tracking-[0.26em] uppercase text-amber-300">
                                VS
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex w-full items-center justify-center pb-10">
            <Card className="w-full max-w-3xl text-sm text-foreground/90 rounded-2xl border border-border bg-black/60 py-6 md:py-7 leading-relaxed flex flex-col items-center overflow-hidden backdrop-blur-xl">
                <div className="flex flex-col items-center gap-1 mb-4">
                    <h2 className="font-barlow font-extrabold text-[2.1em] text-center text-foreground tracking-[0.18em] uppercase">
                        Match found!
                    </h2>
                    <p className="font-barlow font-medium text-[1.05em] text-center text-amber-300 tracking-[0.12em] uppercase flex items-baseline gap-2">
                        {countdownText}
                    </p>
                </div>

                <div className="w-full mb-3 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

                {isPortrait ? renderPortraitLayout() : renderLandscapeLayout()}

                {/* Accept / Decline actions */}
                {!accepted && (
                    <div className="flex gap-3 w-full max-w-sm px-6 mt-4">
                        {onDecline && (
                            <button
                                onClick={onDecline}
                                className="flex-1 rounded-lg border border-border bg-slate-800 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-slate-700 cursor-pointer"
                            >
                                Decline
                            </button>
                        )}
                        <button
                            onClick={handleAccept}
                            className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-amber-400 cursor-pointer"
                        >
                            Accept{countdownNumber !== null ? ` (${countdownNumber}s)` : ''}
                        </button>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default FoundGame;