'use client';

import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import LorcanaBanner from '../_components/_sharedcomponents/Banner/Banner';
import Login from '../_components/Auth/Login/Login';
import { DISCORD_LINK } from '../_utils/commonStrings';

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
            <div className="relative h-[100dvh] overflow-hidden flex flex-col justify-center items-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
            </div>
        );
    }

    return (
        <div className="relative h-[100dvh] overflow-hidden flex flex-col">
            <LorcanaBanner />
            <div className="relative z-0 top-48 flex flex-col md:flex-row items-stretch justify-center w-full px-6 gap-6 mt-6">
                <div className="flex-1 flex justify-center">
                    <Login />
                </div>
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-sm text-foreground/90 text-left rounded-xl border border-border bg-black/55 p-5 leading-relaxed">
                        <h2 className="font-semibold mb-2">What is Illumineers Arena?</h2>
                        <p className="mb-4">
                            Illumineers Arena is an unofficial, fan-made way to enjoy Disney Lorcana online.
                            There is no official Lorcana client, so we provide tools that let you build decks,
                            experiment with lists, and play matches in your browser.
                        </p>
                        <p className="mb-4">
                            It’s free to join: create an account, save your decks and preferences, and connect
                            with other players through our community features.
                        </p>
                        <p className="mb-4">
                            Matchmaking currently pairs you for single games, and we’re actively working on
                            best-of-three and ranked ladders, which will be available soon.
                        </p>
                        <div className="mt-4 flex justify-start">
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
    );
};

export default Auth;
