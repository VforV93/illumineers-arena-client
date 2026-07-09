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

const LiveCountLabel: React.FC<{
    count: number;
    label: string;
    pingColorClass: string;
}> = ({ count, label, pingColorClass }) => (
    <>
        <span className="relative inline-flex">
            {count >= 1 && (
                <span
                    className={`absolute inset-0.5 rounded-md border bg-transparent animate-ping ${pingColorClass}`}
                    aria-hidden
                />
            )}
            <span className="relative rounded-md bg-black/50 px-2 py-0.5 font-bold tabular-nums text-white">
                {count}
            </span>
        </span>{' '}
        {label}
    </>
);

const GamesInProgressLabel: React.FC = () => {
    const { data } = useOngoingGamesQuery();
    const n = (data?.ongoingGames?.numberOfOngoingGames ?? 0) + (data?.ongoingGames?.numberOfOngoingBotGames ?? 0);
    return (
        <LiveCountLabel count={n} label="Games in progress" pingColorClass="border-green-400" />
    );
};

const InQueueLabel: React.FC = () => {
    const { data } = useOngoingGamesQuery();
    const n = data?.queueLengths?.reduce((sum, { length }) => sum + length, 0) ?? 0;
    return (
        <LiveCountLabel count={n} label="In queue" pingColorClass="border-amber-400" />
    );
};

/**
 * Homepage layout: header/banner at top, main content in a
 * centered container with max-width, three columns on desktop, scrollable page.
 */
const Home: React.FC = () => (
    <div className="relative overflow-hidden min-h-full">
        <LorcanaBanner />
        {/* Spacer for fixed Navbar (ControlHub h-14) */}
        <div className="h-14 flex-shrink-0" aria-hidden />
        {/* Hero title — stile shadcn/ui charts */}
        <div className="flex flex-col items-center justify-center px-4 py-8 md:py-12 text-center">
            <div className="relative flex flex-wrap items-center justify-center gap-2">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-5xl lg:text-6xl mix-blend-hard-light opacity-80 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.8))]">
                    {TITLE}
                </h1>
                <BetaTag />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/lorcana/ui/mini_logo_set.png"
                    alt="Attack of the Vine!"
                    className="set-logo-pulse absolute -bottom-8 right-0"
                    style={{ height: '48px', width: 'auto', filter: 'drop-shadow(0 0 18px rgba(80,220,60,0.85))' }}
                />
            </div>
            <p className="mt-4 max-w-[600px] text-lg text-white leading-7 [filter:drop-shadow(2px_4px_6px_black)]">
                {SUBTITLE}
            </p>
        </div>
        {/* Latest News on top, live counts below */}
        <div className="w-full">
            <LatestNewsSection />
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4">
            <div className="mb-4 flex flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2">
                <p className="text-center text-white" aria-label="Public games count">
                    <GamesInProgressLabel />
                </p>
                <p className="text-center text-white" aria-label="Players in queue count">
                    <InQueueLabel />
                </p>
            </div>
            <section
                className="flex flex-1 flex-col gap-4 md:flex-row min-w-0"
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