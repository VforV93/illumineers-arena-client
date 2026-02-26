'use client';

import React from 'react';
import TermsContent from '../_components/Terms/TermsContent';
import { PageContainer } from '../_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '../_components/ui/card';

const TermsOfService: React.FC = () => {
    return (
        <PageContainer>
                <Card className="w-full">
                    <CardHeader className="shrink-0">
                        <CardTitle className="text-lg sm:text-2xl m-0 leading-tight">
                            Terms of Service
                        </CardTitle>
                    </CardHeader>
                    <div className="px-6 border-t border-border shrink-0" />
                    <CardContent className="p-6 pt-4">
                        <TermsContent scrollable={false} />
                    </CardContent>
                </Card>
        </PageContainer>
    );
};

export default TermsOfService;
