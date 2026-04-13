"use client";

import React from "react";
import { PageContainer } from "@/app/_components/_sharedcomponents/PageContainer/PageContainer";
import { Card, CardContent } from "@/app/_components/ui/card";
import { BarChart3 } from "lucide-react";

const StatsPage: React.FC = () => {
    return (
        <PageContainer>
            <Card className="w-full">
                <CardContent className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                    <BarChart3 className="h-10 w-10 text-muted-foreground/40" />
                    <h2 className="text-lg font-semibold text-foreground">
                        Global Stats
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        We are gathering data. Available Soon.
                    </p>
                </CardContent>
            </Card>
        </PageContainer>
    );
};

export default StatsPage;
