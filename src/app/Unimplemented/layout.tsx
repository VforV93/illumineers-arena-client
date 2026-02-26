import React from 'react';

export default function UnimplementedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div
            className="min-h-full min-h-[100dvh] bg-cover bg-center flex flex-col"
        >
            <div className="h-14 flex-shrink-0" aria-hidden />
            <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-2 md:px-6 md:pb-16 md:pt-4">
                <div className="p-4 md:p-6 z-10 bg-black/60 border border-border backdrop-blur-[30px] rounded-xl w-full min-h-0">
                    {children}
                </div>
            </div>
        </div>
    );
}