"use client";

import React from "react";
import { PageContainer } from "@/app/_components/_sharedcomponents/PageContainer/PageContainer";
import { GlobalStatsPage } from "@/app/_components/Stats/GlobalStatsPage";

const StatsPage: React.FC = () => {
    return (
        <PageContainer>
            <GlobalStatsPage />
        </PageContainer>
    );
};

export default StatsPage;
