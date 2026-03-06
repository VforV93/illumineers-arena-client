'use client';

import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import Login from '../_components/Auth/Login/Login';
import BetaTag from '../_components/_sharedcomponents/BetaTag/BetaTag';
import { DISCORD_LINK, TITLE, SUBTITLE } from '../_utils/commonStrings';

const Auth: React.FC = () => {
    const { data: session, status } = useSession();
    const searchParams = useSearchParams();
    const router = useRouter();
    const callbackUrl = searchParams.get('callbackUrl') || '/';

    useEffect(() => {
        if (status === 'authenticated' && session) {
            router.push(callbackUrl);
        }
    }, [status, session, callbackUrl, router]);

    if (status === 'loading' || (status === 'authenticated' && session)) {
        return (
            <div className="relative min-h-[100dvh] flex flex-col justify-center items-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
            </div>
        );
    }

    return (
        <div className="relative overflow-hidden min-h-full">
            <LorcanaBanner />
            {/* Spacer per la navbar fissa */}
            <div className="h-14 flex-shrink-0" aria-hidden />
            <div className="relative z-0 flex flex-col items-stretch justify-center w-full px-6 mt-4">
                <div className="flex flex-col items-center mb-8 text-center">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl lg:text-5xl mix-blend-hard-light opacity-80 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.8))]">
                            {TITLE}
                        </h1>
                        <BetaTag />
                    </div>
                    <p className="mt-3 max-w-[520px] text-base md:text-lg text-white leading-7 [filter:drop-shadow(2px_4px_6px_black)]">
                        {SUBTITLE}
                    </p>
                </div>
                <div className="flex w-full items-center justify-center pb-10">
                    <div className="w-full max-w-3xl text-sm text-foreground/90 rounded-2xl border border-border bg-black/60 p-6 md:p-7 leading-relaxed shadow-lg">
                        <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
                            <div className="w-full md:w-[260px] lg:w-[280px] flex-shrink-0">
                                <Login />
                            </div>
                            <div className="flex-1 space-y-3">
                                <h2 className="font-semibold text-base md:text-lg">What is Illumineers Arena?</h2>
                                <p>
                                    Illumineers Arena is an unofficial, fan-made way to enjoy Disney Lorcana online.
                                    There is no official Lorcana client, so we provide tools that let you build decks,
                                    experiment with lists, and play matches in your browser.
                                </p>
                                <p>
                                    It’s free to join: create an account, save your decks and preferences, and connect
                                    with other players through our community features.
                                </p>
                                <p>
                                    Matchmaking currently supports both single games and best-of-three matches, and we’re actively working on
                                    ranked ladders, which will be available soon.
                                </p>
                                <div className="pt-2 flex justify-start">
                                    <a
                                        href={DISCORD_LINK}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 font-semibold rounded-full px-6 py-2 min-h-[44px] bg-[#5865F2] hover:bg-[#4752C4] text-white shadow-[0_4px_14px_rgba(88,101,242,0.45)] hover:shadow-[0_6px_18px_rgba(88,101,242,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <img src="/discord.svg" alt="" className="w-5 h-5" />
                                        Join our Discord community
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;
