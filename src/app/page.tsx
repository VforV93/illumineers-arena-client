'use client';

import React from 'react';
import LorcanaBanner from './_components/_sharedcomponents/Banner/Banner';
import HomePagePlayMode from './_components/HomePage/HomePagePlayMode';
import HomePageStatsPanel from './_components/HomePage/HomePageStatsPanel';
import HomePageOngoingGamesTable from './_components/HomePage/HomePageOngoingGamesTable';
import LatestNewsSection from './_components/HomePage/News/LatestNewsSection';
import { useOngoingGamesQuery } from './_hooks/queries/useOngoingGamesQuery';
import { TITLE, SUBTITLE } from './_utils/commonStrings';
import BetaTag from './_components/_sharedcomponents/BetaTag/BetaTag';
import { GameBoardLayoutToggle } from './_components/HomePage/GameBoardLayoutToggle';

const GamesInProgressLabel: React.FC = () => {
    const { data } = useOngoingGamesQuery();
    const n = (data?.ongoingGames?.numberOfOngoingGames ?? 0) + (data?.ongoingGames?.numberOfOngoingBotGames ?? 0);
    return (
        <>
            <span className="relative inline-flex">
                {n >= 1 && (
                    <span
                        className="absolute inset-0.5 rounded-md border border-green-400 bg-transparent animate-ping"
                        aria-hidden
                    />
                )}
                <span
                    className={'relative rounded-md bg-black/50 px-2 py-0.5 font-bold tabular-nums text-white'}
                >
                    {n}
                </span>
            </span>{' '}
            Games in progress
        </>
    );
};

/**
 * Homepage layout inspired by Duels.ink: header/banner at top, main content in a
 * centered container with max-width, three columns on desktop, scrollable page.
 */
const Home: React.FC = () => (
    <div className="relative overflow-hidden min-h-full">
        <LorcanaBanner />
        {/* Spacer for fixed Navbar (ControlHub h-14) */}
        <div className="h-14 flex-shrink-0" aria-hidden />
        {/* Hero title — stile shadcn/ui charts */}
        <div className="flex flex-col items-center justify-center px-4 py-8 md:py-12 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-5xl lg:text-6xl mix-blend-hard-light opacity-80 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.8))]">
                    {TITLE}
                </h1>
                <BetaTag />
            </div>
            <p className="mt-4 max-w-[600px] text-lg text-white leading-7 [filter:drop-shadow(2px_4px_6px_black)]">
                {SUBTITLE}
            </p>
        </div>
        {/* Latest News: sezione full width in alto */}
        <div className="w-full pb-4 md:pb-6">
            <LatestNewsSection />
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4">
            <div className="flex flex-col items-center gap-4 mb-4">
                {/* <GameBoardLayoutToggle /> */}
                <p className="text-center text-white" aria-label="Public games count">
                    <GamesInProgressLabel />
                </p>
            </div>
            <section
                className="flex flex-1 flex-col-reverse gap-4 md:flex-row min-w-0"
                aria-label="Play mode and stats"
            >
                <div className="flex-1 min-w-0">
                    <HomePagePlayMode />
                </div>
                <div className="flex-1 min-w-0">
                    <HomePageStatsPanel />
                </div>
            </section>
            <section
                className="mt-4 md:mt-6"
                aria-label="Current games progress"
            >
                <HomePageOngoingGamesTable />
            </section>
        </div>
    </div>
);

export default Home;