'use client';

import * as React from 'react';
import { Gift } from 'lucide-react';
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/_components/ui/card';
import { PrizeWall } from '@/app/_components/Shop/PrizeWall/PrizeWall';

export default function PrizeWallPage(): React.ReactElement {
    return (
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="shrink-0">
                    <CardTitle className="text-lg sm:text-2xl m-0 leading-tight flex items-center gap-2">
                        <Gift className="w-6 h-6 text-muted-foreground shrink-0" aria-hidden />
                        Prize Wall
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <PrizeWall />
                </CardContent>
            </Card>
        </PageContainer>
    );
}
