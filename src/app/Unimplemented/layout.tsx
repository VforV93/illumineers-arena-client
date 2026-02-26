import React from 'react';
import { s3LorcanaBackgroundURL } from '@/app/_utils/s3Utils';

export default function UnimplementedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div
            className="h-screen overflow-hidden bg-cover bg-center flex flex-col items-center justify-center"
            style={{ backgroundImage: `url(${s3LorcanaBackgroundURL()})` }}
        >
            <div className="p-[30px] z-10 bg-black/60 border-[3px] border-transparent backdrop-blur-[30px] rounded-[15px] w-[95vw] h-[81vh]">
                {children}
            </div>
        </div>
    );
}