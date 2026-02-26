'use client';
import PreferencesComponent from '@/app/_components/_sharedcomponents/Preferences/PreferencesComponent';
import React from 'react';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';
import { useRouter } from 'next/navigation';
import { TITLE } from '../_utils/commonStrings';

const Preferences: React.FC = () => {
    const router = useRouter();

    const handleExit = () => {
        router.push('/');
    };

    return (
        <div
            className="h-screen overflow-hidden bg-cover bg-center grid"
            style={{ backgroundImage: `url(${s3LorcanaBackgroundURL()})` }}
        >
            <h1
                className="ml-[60px] text-[2.5em] font-semibold text-white self-start mt-2.5 cursor-pointer z-[2]"
                onClick={handleExit}
            >
                {TITLE}
            </h1>
            <PreferencesComponent
                sidebarOpen={false}
                isPreferenceOpen={true}
                tabs={['general', 'soundOptions', 'cardBacks']}
                variant={'homePage'}
            />
        </div>
    );
};

export default Preferences;
