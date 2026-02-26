'use client';

import React from 'react';
import TermsContent from '../_components/Terms/TermsContent';

const TermsOfService: React.FC = () => {

    return (
        <div
            className="relative min-h-full min-h-[100dvh] flex flex-col bg-cover bg-center"
            style={{ backgroundImage: 'url(/lorcana/default-background.webp)' }}
        >
            <div className="h-14 flex-shrink-0" aria-hidden />
            <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4">
                <div className="w-full max-w-[1000px] mx-auto">
                    <div className="w-full bg-black/50 backdrop-blur-md rounded-xl sm:rounded-[18px] shadow-xl text-white p-4 sm:p-6 flex flex-col">
                        <div className="flex flex-row items-center justify-between shrink-0">
                            <h1 className="text-lg sm:text-2xl font-semibold text-white m-0 leading-tight">
                                Terms of Service
                            </h1>
                        </div>
                        <div className="my-4 border-t border-white/20 shrink-0" />
                        <div className="min-h-0">
                            <TermsContent scrollable={true} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
