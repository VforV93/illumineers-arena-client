'use client';
import PreferencesComponent from '@/app/_components/_sharedcomponents/Preferences/PreferencesComponent';
import React from 'react';
import { useRouter } from 'next/navigation';
import { TITLE } from '../_utils/commonStrings';

const Preferences: React.FC = () => {
    const router = useRouter();

    const handleExit = () => {
        router.push('/');
    };

    return (
        <div
            className="min-h-full min-h-[100dvh] bg-cover bg-center flex flex-col"
        >
            <div className="h-14 flex-shrink-0" aria-hidden />
            <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-2 pt-1 md:px-6 md:pb-3 md:pt-2">
                <PreferencesComponent
                    sidebarOpen={false}
                    isPreferenceOpen={true}
                    tabs={['general', 'soundOptions', 'cardBacks']}
                    variant={'homePage'}
                />
            </div>
        </div>
    );
};

export default Preferences;
