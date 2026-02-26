'use client';

import React from 'react';
import UnimplementedContent from '@/app/_components/Unimplemented/UnimplementedContent';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '@/app/_components/ui/card';

export default function UnimplementedPage() {
    return (
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="shrink-0">
                    <CardTitle className="text-lg sm:text-2xl m-0 leading-tight">
                        Unimplemented Cards
                    </CardTitle>
                </CardHeader>
                <div className="px-6 border-t border-border shrink-0" />
                <CardContent className="flex-1 min-h-0 flex flex-col p-6 pt-4 overflow-hidden">
                    <UnimplementedContent />
                </CardContent>
            </Card>
        </PageContainer>
    );
}
