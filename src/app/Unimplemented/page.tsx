'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import UnimplementedContent from '@/app/_components/Unimplemented/UnimplementedContent';

export default function UnimplementedPage() {
    const router = useRouter();

    return (
        <div className="w-full h-full flex flex-col overflow-y-hidden">
            <div className="w-full flex items-center justify-center mb-4 relative">
                <h2 className="text-lg sm:text-xl font-medium text-foreground m-0">
                    Unimplemented Cards
                </h2>
            </div>
            <UnimplementedContent />
        </div>
    );
}
