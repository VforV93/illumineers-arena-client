'use client';

import React from 'react';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { ArrowLeft } from 'lucide-react';
import { TITLE } from '../_utils/commonStrings';
import TermsContent from '../_components/Terms/TermsContent';

const TermsOfService: React.FC = () => {
    const router = useRouter();
    const handleExit = () => router.push('/');

    return (
        <div
            className="relative min-h-screen min-h-[100dvh] flex flex-col bg-cover bg-center pt-16"
            style={{ backgroundImage: `url(${s3LorcanaBackgroundURL()})` }}
        >
            {/* Spacer for fixed Navbar (ControlHub) so header is visible */}
            <header className="contents shrink-0">
                <button
                    type="button"
                    onClick={handleExit}
                    className="ml-4 sm:ml-[60px] mt-2 sm:mt-[10px] text-xl sm:text-3xl md:text-4xl font-semibold text-white self-start cursor-pointer z-[2] tracking-wide hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
                >
                    {TITLE}
                </button>
            </header>

            <div className="flex-1 flex justify-center items-start w-full p-4 sm:p-6 min-h-0">
                <div className="relative w-full max-w-[1000px] my-auto">
                    <div className="w-full bg-black/50 backdrop-blur-md rounded-xl sm:rounded-[18px] shadow-xl text-white p-4 sm:p-6 flex flex-col">
                        <div className="flex flex-row items-center justify-between shrink-0">
                            <h1 className="text-lg sm:text-2xl font-semibold text-white m-0 leading-tight">
                                Terms of Service
                            </h1>
                            <AppButton size="icon" onClick={handleExit} aria-label="Back">
                                <ArrowLeft className="h-4 w-4" />
                            </AppButton>
                        </div>
                        <div className="my-4 border-t border-white/20 shrink-0" />
                        <div className="flex-1 min-h-0 overflow-auto">
                            <TermsContent scrollable={true} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
