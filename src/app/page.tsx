'use client';

import React from 'react';
import LorcanaBanner from './_components/_sharedcomponents/Banner/Banner';
import PublicGames from './_components/HomePage/PublicGames/PublicGames';
import HomePagePlayMode from './_components/HomePage/HomePagePlayMode';
import NewsColumn from './_components/HomePage/News/News';

const Home: React.FC = () => (
    <div className="relative overflow-hidden min-h-[100dvh]">
        <LorcanaBanner />
        <div className="flex flex-col md:flex-row h-[100dvh] max-h-[100dvh] mx-auto px-3 pt-4 pb-12 md:pt-4 md:pb-12 gap-4 md:gap-3">
            <section
                className="flex justify-center h-[calc(100%-8.5rem)] self-end px-3 w-full md:w-[20%] md:min-w-0 shrink-0"
                aria-label="Public games"
            >
                <PublicGames />
            </section>
            <section
                className="flex justify-center h-[calc(100%-8.5rem)] self-end px-3 flex-1 min-w-0"
                aria-label="Play mode"
            >
                <HomePagePlayMode />
            </section>
            <section
                className="flex justify-center h-[calc(100%-8.5rem)] self-end px-3 w-full md:w-[40%] md:min-w-0 shrink-0"
                aria-label="News"
            >
                <NewsColumn />
            </section>
        </div>
    </div>
);

export default Home;