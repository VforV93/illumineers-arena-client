import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard/AppCard';
import { Button } from '@/app/_components/ui/button';
import { cn } from '@/lib/utils';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';
import { useUser } from '@/app/_contexts/User.context';
import { isAuthenticatedSession } from '@/lib/auth';

type OngoingGame = {
    id: string;
    isPrivate: boolean;
    player1Username: string;
    player2Username: string;
    matchmakingType: string;
    lorcanaFormat: string;
    gamesToWinMode: string;
};

type GameViewMode = 'ranked' | 'casual';

function buildFormatLabel(game: OngoingGame): string {
    const typeLabel =
        game.matchmakingType === 'Ranked'
            ? 'Ranked'
            : 'Casual';

    const formatLabel =
        game.lorcanaFormat === 'core'
            ? 'Core'
            : game.lorcanaFormat === 'nextSetPreview'
              ? 'Next Set'
              : game.lorcanaFormat === 'infinity'
                ? 'Infinity'
                : game.lorcanaFormat;

    const modeLabel =
        game.gamesToWinMode === 'bestOfOne'
            ? 'Bo1'
            : game.gamesToWinMode === 'bestOfThree'
              ? 'Bo3'
              : game.gamesToWinMode;

    return `${typeLabel} · ${formatLabel} · ${modeLabel}`;
}

interface HomePageOngoingGamesTableProps {
    className?: string;
}

const HomePageOngoingGamesTable: React.FC<HomePageOngoingGamesTableProps> = ({
    className,
}) => {
    const router = useRouter();
    const { data: session } = useSession();
    const { user } = useUser();
    const { data, isLoading } = useOngoingGamesQuery();

    const [visibleCount, setVisibleCount] = useState(15);
    const [viewMode, setViewMode] = useState<GameViewMode>('ranked');

    const allGames = useMemo((): OngoingGame[] => {
        if (!data) return [];
        return data.ongoingGames.ongoingGames.flatMap((byFormat) =>
            byFormat.ongoingGames.map((game) => ({
                id: game.id,
                isPrivate: game.isPrivate,
                player1Username:
                    (game as unknown as { player1Username?: string }).player1Username ??
                    game.player1Id,
                player2Username:
                    (game as unknown as { player2Username?: string }).player2Username ??
                    game.player2Id,
                matchmakingType: byFormat.format.matchmakingType ?? 'Quick',
                lorcanaFormat: byFormat.format.LorcanaFormat,
                gamesToWinMode: byFormat.format.gamesToWinMode,
            }))
        );
    }, [data]);

    const filteredGames = useMemo(
        () =>
            allGames.filter((game) =>
                viewMode === 'ranked'
                    ? game.matchmakingType === 'Ranked'
                    : game.matchmakingType !== 'Ranked'
            ),
        [allGames, viewMode]
    );

    const visibleGames = useMemo(
        () => filteredGames.slice(0, visibleCount),
        [filteredGames, visibleCount]
    );

    const hasMore = visibleCount < filteredGames.length;

    const handleShowMore = () => {
        setVisibleCount((prev) => Math.min(prev + 15, filteredGames.length));
    };

    const handleSpectate = async (gameId: string) => {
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
            const responseData = await response.json();
            if (responseData.success) {
                router.push('/GameBoard?spectator=true');
            } else {
                console.error('Failed to join as spectator:', responseData.message);
            }
        } catch (err) {
            console.error('Error joining as spectator:', err);
        }
    };

    return (
        <AppCard
            className={cn(
                'h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground',
                className
            )}
        >
            <CardContent className="p-4 md:p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {viewMode === 'ranked'
                                ? 'Ranked games in progress'
                                : 'Casual games in progress'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="inline-flex items-center gap-1 rounded-full bg-black/40 p-0.5 border border-border/60">
                            <button
                                type="button"
                                className={cn(
                                    'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors',
                                    viewMode === 'ranked'
                                        ? 'bg-emerald-600/80 text-white'
                                        : 'text-muted-foreground hover:text-foreground'
                                )}
                                onClick={() => {
                                    setViewMode('ranked');
                                    setVisibleCount(15);
                                }}
                            >
                                Ranked
                            </button>
                            <button
                                type="button"
                                className={cn(
                                    'px-2 py-0.5 text-[0.7rem] font-medium rounded-full transition-colors',
                                    viewMode === 'casual'
                                        ? 'bg-sky-600/80 text-white'
                                        : 'text-muted-foreground hover:text-foreground'
                                )}
                                onClick={() => {
                                    setViewMode('casual');
                                    setVisibleCount(15);
                                }}
                            >
                                Casual
                            </button>
                        </div>
                    </div>
                </div>

                <div className="relative -mx-4 md:mx-0">
                    <div className="overflow-x-auto">
                        {isLoading ? (
                            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                                Loading games...
                            </div>
                        ) : filteredGames.length === 0 ? (
                            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                                No games in progress
                            </div>
                        ) : (
                            <table className="w-full border-collapse text-xs md:text-sm">
                                <thead>
                                    <tr className="border-b border-border/60 bg-black/40">
                                        <th className="whitespace-nowrap px-4 py-2 text-left font-semibold text-muted-foreground">
                                            Player 1
                                        </th>
                                        <th className="whitespace-nowrap px-4 py-2 text-left font-semibold text-muted-foreground">
                                            Player 2
                                        </th>
                                        <th className="whitespace-nowrap px-4 py-2 text-center font-semibold text-muted-foreground">
                                            Format
                                        </th>
                                        <th className="whitespace-nowrap px-4 py-2 text-right font-semibold text-muted-foreground">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleGames.map((game) => (
                                        <tr
                                            key={game.id}
                                            className="border-b border-border/40 hover:bg-black/40 transition-colors"
                                        >
                                            <td className="px-4 py-2 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-400/70 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-[0.6rem] font-black text-black">
                                                        R
                                                    </span>
                                                    <span className="truncate max-w-[8rem] md:max-w-[10rem] text-sm font-medium text-foreground">
                                                        {game.player1Username}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-sky-400/70 bg-gradient-to-br from-sky-300 via-sky-500 to-sky-700 text-[0.6rem] font-black text-black">
                                                        R
                                                    </span>
                                                    <span className="truncate max-w-[8rem] md:max-w-[10rem] text-sm font-medium text-foreground">
                                                        {game.player2Username}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 text-center align-middle">
                                                <span className="inline-flex items-center justify-center rounded-full bg-indigo-900/70 px-2.5 py-0.5 text-[0.7rem] font-medium text-indigo-100 border border-indigo-500/60">
                                                    {buildFormatLabel(game)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2 text-right align-middle">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="text-xs"
                                                    disabled={game.isPrivate}
                                                    onClick={() => handleSpectate(game.id)}
                                                >
                                                    Spectate
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                    <p className="text-[0.7rem] text-muted-foreground">
                        Showing{' '}
                        <span className="font-semibold text-foreground">
                            {visibleGames.length}
                        </span>{' '}
                        of{' '}
                        <span className="font-semibold text-foreground">
                            {filteredGames.length}
                        </span>{' '}
                        {viewMode === 'ranked' ? 'ranked' : 'casual'} games
                    </p>
                    {hasMore && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleShowMore}
                            className="text-xs"
                        >
                            Show more
                        </Button>
                    )}
                </div>
            </CardContent>
        </AppCard>
    );
};

export default HomePageOngoingGamesTable;
