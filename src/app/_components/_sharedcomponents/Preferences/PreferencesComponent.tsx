'use client';

import React, { useState, useEffect, useRef, useContext } from 'react';
import { X, Menu } from 'lucide-react';
import VerticalTabs from '@/app/_components/_sharedcomponents/Preferences/_subComponents/VerticalTabs';
import { getTabLabel } from '@/app/_components/_sharedcomponents/Preferences/_subComponents/VerticalTabs';
import { IPreferenceProps } from '@/app/_components/_sharedcomponents/Preferences/Preferences.types';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu';
import { GameContext } from '@/app/_contexts/Game.context';
import { useRankingQuery } from '@/app/_hooks/queries/useRankingQuery';
import RankedProgressSummary from '@/app/_components/_sharedcomponents/RankedProgressSummary/RankedProgressSummary';
import Confetti from 'react-confetti';

const SIDEBAR_WIDTH = '16rem';

function getGameEndTitleAndSubtitle(gameEndState: IPreferenceProps['gameEndState']): { title: string; subtitle: string | undefined } {
    let preferencesTitle = 'PREFERENCES';
    let preferencesSubtitle: string | undefined;

    if (!gameEndState) {
        return { title: preferencesTitle, subtitle: preferencesSubtitle };
    }

    const {
        winners,
        isBo3Mode,
        isBo3SetComplete,
        isPlayerWinner,
        currentGameNumber,
        gameEndedTitleBase,
        isSpectator,
        getWinnerDisplayName,
    } = gameEndState;

    if (winners.length > 1) {
        preferencesTitle = isBo3Mode
            ? `${gameEndedTitleBase} in a draw`
            : 'Game ended in a draw';
    } else if (winners.length === 1) {
        if (!isSpectator) {
            if (isBo3Mode) {
                preferencesTitle = isBo3SetComplete
                    ? (isPlayerWinner ? 'YOU WON THE SET! 🎉' : 'YOU LOST THE SET 😢')
                    : (isPlayerWinner ? `YOU WON GAME ${currentGameNumber}! 🎉` : `YOU LOST GAME ${currentGameNumber} 😢`);
            } else {
                preferencesTitle = isPlayerWinner ? 'YOU WON! 🎉' : 'YOU LOST 😢';
            }
            preferencesSubtitle = `Winner: ${getWinnerDisplayName(winners[0])}`;
        } else {
            preferencesTitle = gameEndedTitleBase;
            preferencesSubtitle = `Winner is ${getWinnerDisplayName(winners[0])}`;
        }
    }

    return { title: preferencesTitle, subtitle: preferencesSubtitle };
}

const PreferencesComponent: React.FC<IPreferenceProps> = ({
    isPreferenceOpen,
    sidebarOpen,
    preferenceToggle,
    tabs = [],
    title: titleProp,
    variant = 'gameBoard',
    subtitle: subtitleProp,
    titleVariant: titleVariantProp = 'default',
    gameEndState,
}) => {
    const router = useRouter();
    const visibleTabs = tabs.filter((t) => t !== 'logout');
    const firstTab = visibleTabs[0] ?? 'general';
    const [tabValue, setTabValue] = useState(firstTab);
    const [prefsSnapshot, setPrefsSnapshot] = useState(() => ({
        open: isPreferenceOpen,
        firstTab,
    }));

    const gameCtx = useContext(GameContext);
    const lobbyState = gameCtx?.lobbyState;
    const rankingUpdate = gameCtx?.rankingUpdate ?? null;

    if (
        isPreferenceOpen !== prefsSnapshot.open ||
        (isPreferenceOpen && firstTab !== prefsSnapshot.firstTab)
    ) {
        setPrefsSnapshot({ open: isPreferenceOpen, firstTab });
        if (isPreferenceOpen && tabValue !== firstTab) {
            setTabValue(firstTab);
        }
    }

    const isGameEnd = !!gameEndState;
    const [animPhase, setAnimPhase] = useState<'intro' | 'reveal'>(() =>
        isPreferenceOpen && isGameEnd ? 'intro' : 'reveal'
    );
    const [introRankVisible, setIntroRankVisible] = useState(false);
    const [winSize, setWinSize] = useState({ width: 0, height: 0 });
    const prevOpenRef = useRef(isPreferenceOpen);

    const { tierConfig } = useRankingQuery();

    useEffect(() => {
        let openIntroTimeoutId: ReturnType<typeof setTimeout> | undefined;
        if (isPreferenceOpen && !prevOpenRef.current && isGameEnd) {
            openIntroTimeoutId = setTimeout(() => setAnimPhase('intro'), 0);
        }
        prevOpenRef.current = isPreferenceOpen;
        return () => {
            if (openIntroTimeoutId !== undefined) {
                clearTimeout(openIntroTimeoutId);
            }
        };
    }, [isPreferenceOpen, isGameEnd]);

    useEffect(() => {
        const frameId = requestAnimationFrame(() => {
            setWinSize({ width: window.innerWidth, height: window.innerHeight });
        });
        return () => cancelAnimationFrame(frameId);
    }, []);

    useEffect(() => {
        if (animPhase !== 'intro') {
            return;
        }
        const resetId = setTimeout(() => setIntroRankVisible(false), 0);
        const rankTimer = setTimeout(() => setIntroRankVisible(true), 3400);
        const revealTimer = setTimeout(() => setAnimPhase('reveal'), 8000);
        return () => {
            clearTimeout(resetId);
            clearTimeout(rankTimer);
            clearTimeout(revealTimer);
        };
    }, [animPhase]);

    const isRanked = (lobbyState?.gameType === 'Ranked' || lobbyState?.matchmakingType === 'Ranked') && introRankVisible;


    const handleBackButton = () => {
        router.push('/');
    };

    if (!isPreferenceOpen) return null;

    const { title: gameEndTitle, subtitle: gameEndSubtitle } = getGameEndTitleAndSubtitle(gameEndState);
    const title = gameEndState ? gameEndTitle : (titleProp ?? 'PREFERENCES');
    const subtitle = gameEndState ? gameEndSubtitle : subtitleProp;
    const titleVariant = gameEndState ? 'gameEnd' : titleVariantProp;

    // Intro animation screen for game end
    if (isGameEnd && animPhase === 'intro') {
        const isWin = gameEndState?.isPlayerWinner && !gameEndState?.isSpectator;
        const isDraw = (gameEndState?.winners?.length ?? 0) > 1;
        return (
            <div
                className="animate-game-end-bg fixed inset-0 z-[2001] flex cursor-pointer flex-col items-center justify-center overflow-hidden"
                style={{
                    background: isWin
                        ? 'radial-gradient(ellipse at 50% 55%, rgba(234,179,8,0.22) 0%, #060501 65%)'
                        : isDraw
                            ? 'radial-gradient(ellipse at 50% 55%, rgba(99,102,241,0.18) 0%, #020208 65%)'
                            : 'radial-gradient(ellipse at 50% 55%, rgba(220,38,38,0.18) 0%, #060101 65%)',
                }}
                onClick={() => setAnimPhase('reveal')}
            >
                {/* confetti for victory */}
                {isWin && (
                    <Confetti
                        width={winSize.width}
                        height={winSize.height}
                        numberOfPieces={320}
                        gravity={0.18}
                        recycle={false}
                        colors={['#fbbf24', '#f59e0b', '#fde68a', '#ffffff', '#a78bfa', '#60a5fa']}
                        className="pointer-events-none"
                    />
                )}
                {/* animated glow layer */}
                <div
                    className={cn(
                        'pointer-events-none absolute inset-0',
                        isWin ? 'animate-game-end-win-glow' : 'animate-game-end-loss-glow'
                    )}
                    style={{
                        background: isWin
                            ? 'radial-gradient(ellipse at 50% 50%, rgba(234,179,8,0.12) 0%, transparent 60%)'
                            : isDraw
                                ? 'radial-gradient(ellipse at 50% 50%, rgba(99,102,241,0.12) 0%, transparent 60%)'
                                : 'radial-gradient(ellipse at 50% 50%, rgba(220,38,38,0.10) 0%, transparent 60%)',
                    }}
                />
                <p
                    className={cn(
                        'animate-game-end-title select-none px-6 text-center font-black tracking-tight',
                        'text-6xl sm:text-7xl md:text-8xl lg:text-[7rem]',
                        isWin
                            ? 'text-yellow-400 drop-shadow-[0_0_60px_rgba(234,179,8,0.9)]'
                            : isDraw
                                ? 'text-indigo-300 drop-shadow-[0_0_40px_rgba(99,102,241,0.7)]'
                                : 'text-red-400 drop-shadow-[0_0_40px_rgba(220,38,38,0.7)]'
                    )}
                >
                    {title}
                </p>
                {subtitle && (
                    <p className="animate-game-end-sub mt-6 px-4 text-center text-xl text-foreground md:text-2xl">
                        {subtitle}
                    </p>
                )}
                {isRanked && rankingUpdate && (
                    <div className="animate-game-end-reveal pointer-events-none mt-8 w-full max-w-sm px-6 bg-black/70 rounded-lg pt-2">
                        <RankedProgressSummary snapshot={rankingUpdate} tierConfig={tierConfig} />
                    </div>
                )}
                <p className="absolute bottom-8 animate-pulse text-xs text-muted-foreground/50">
                    Tap to continue
                </p>
            </div>
        );
    }

    const currentLabel = getTabLabel(tabValue) ?? 'Preferences';
    const isGameEndTitle = titleVariant === 'gameEnd';
    const titleClassName = isGameEndTitle
        ? 'text-3xl md:text-4xl font-bold tracking-tight'
        : 'text-base font-semibold tracking-tight sm:text-sm';

    // Mobile: header con hamburger + dropdown e solo contenuto
    const mobileLayout = (
        <>
            <header className="flex md:hidden shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className={cn(
                                    'inline-flex size-10 items-center justify-center rounded-md',
                                    'text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                )}
                                aria-label="Open preferences menu"
                            >
                                <Menu className="size-5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            className={cn('w-56', variant === 'gameBoard' && 'z-[2001]')}
                        >
                            {visibleTabs.map((tabName) => {
                                const label = getTabLabel(tabName);
                                if (!label) return null;
                                const isActive = tabValue === tabName;
                                return (
                                    <DropdownMenuItem
                                        key={tabName}
                                        onClick={() => setTabValue(tabName)}
                                        className={cn(
                                            isActive && 'bg-accent font-medium'
                                        )}
                                    >
                                        {label}
                                    </DropdownMenuItem>
                                );
                            })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <div className="min-w-0 flex-1">
                        {title && !isGameEndTitle && (
                            <h1 className={cn('truncate', titleClassName)}>
                                {title}
                            </h1>
                        )}
                        <p className="truncate text-sm text-muted-foreground sm:text-xs">
                            {currentLabel}
                        </p>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                    {variant === 'homePage' && (
                        <AppButton
                            variant="secondary"
                            size="sm"
                            onClick={handleBackButton}
                        >
                            Back
                        </AppButton>
                    )}
                    {variant === 'gameBoard' && preferenceToggle && (
                        <button
                            type="button"
                            onClick={preferenceToggle}
                            className={cn(
                                'inline-flex size-9 items-center justify-center rounded-md',
                                'text-muted-foreground hover:bg-muted hover:text-foreground',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                            )}
                            aria-label="Close preferences"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>
            </header>
            <main className="flex-1 min-h-0 flex flex-col overflow-hidden bg-background md:flex-1">
                {isGameEndTitle && title && (
                    <div className="flex shrink-0 flex-col items-center justify-center gap-1 px-4 py-6 text-center">
                        <p className="text-3xl md:text-4xl font-bold tracking-tight">
                            {title}
                        </p>
                        {subtitle && (
                            <p className="text-sm text-muted-foreground">{subtitle}</p>
                        )}
                    </div>
                )}
                <VerticalTabs
                    tabs={visibleTabs}
                    variant={variant}
                    contentOnly
                    value={tabValue}
                    onValueChange={setTabValue}
                />
            </main>
        </>
    );

    // Desktop: sidebar (nav) + main content
    const sidebarLayout = (
        <aside
            className={cn(
                'hidden md:flex flex-col shrink-0 border-r transition-[width] ease-linear',
                'bg-[var(--sidebar)] text-[var(--sidebar-foreground)] border-[var(--sidebar-border)]'
            )}
            style={{ width: SIDEBAR_WIDTH }}
        >
            <div className="flex flex-col gap-1 p-4 border-b border-[var(--sidebar-border)]">
                {title && !isGameEndTitle && (
                    <h1 className="text-sm font-semibold tracking-tight">
                        {title}
                    </h1>
                )}
                {subtitle && !isGameEndTitle && (
                    <p className="text-xs opacity-80">{subtitle}</p>
                )}
                <div className="mt-2 flex items-center gap-2">
                    {variant === 'homePage' && (
                        <AppButton
                            variant="secondary"
                            size="sm"
                            onClick={handleBackButton}
                        >
                            Back
                        </AppButton>
                    )}
                    {variant === 'gameBoard' && preferenceToggle && (
                        <button
                            type="button"
                            onClick={preferenceToggle}
                            className={cn(
                                'inline-flex items-center justify-center rounded-md p-2 opacity-80',
                                'hover:bg-[var(--sidebar-accent)] hover:opacity-100',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sidebar-ring)]'
                            )}
                            aria-label="Close preferences"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
            <VerticalTabs
                tabs={visibleTabs}
                variant={variant}
                sidebarStyle
                value={tabValue}
                onValueChange={setTabValue}
            />
        </aside>
    );

    const layout = (
        <div className="flex flex-1 min-h-0 w-full flex-col md:flex-row">
            {sidebarLayout}
            {/* Mobile: header + content; Desktop: solo content (la sidebar è a sinistra) */}
            {mobileLayout}
        </div>
    );

    if (variant === 'homePage') {
        return (
            <div className="relative z-10 flex w-full justify-center items-start pt-2 md:pt-4 pb-12 px-0 md:px-4">
                <div className="w-full max-w-5xl flex flex-col md:rounded-xl md:border md:border-border bg-card text-card-foreground shadow-lg overflow-hidden md:min-h-[min(80vh,640px)]">
                    {layout}
                </div>
            </div>
        );
    }

    // Game end: full-page reveal, no border
    if (isGameEnd) {
        return (
            <div className="fixed inset-0 z-[2000] flex flex-col overflow-hidden bg-background text-foreground">
                {layout}
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-background/80 p-3 backdrop-blur-sm pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4">
            <div className="flex h-[min(90dvh,720px)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground text-base shadow-xl">
                {layout}
            </div>
        </div>
    );
};

export default PreferencesComponent;
