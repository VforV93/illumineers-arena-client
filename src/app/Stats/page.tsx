"use client";

import React from "react";
import { PageContainer } from "@/app/_components/_sharedcomponents/PageContainer/PageContainer";
import { GlobalStatsPage } from "@/app/_components/Stats/GlobalStatsPage";
import { Card, CardContent } from "@/app/_components/ui/card";

const StatsPage: React.FC = () => {
    return (
        <PageContainer>
            <Card className="w-full">
                <CardContent className="p-6">
                    <GlobalStatsPage />
                </CardContent>
            </Card>
        </PageContainer>
    );
};

export default StatsPage;
