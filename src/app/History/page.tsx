"use client";

import React from "react";
import { PageContainer } from "@/app/_components/_sharedcomponents/PageContainer/PageContainer";
import { Card, CardContent } from "@/app/_components/ui/card";
import { HistoryMatchesPage } from "@/app/_components/GameHistory/GameHistoryPage";

export default function AccountRoute() {
    return (
        <PageContainer>
            <Card className="w-full">
                <CardContent className="p-6">
                    <HistoryMatchesPage />
                </CardContent>
            </Card>
        </PageContainer>
    );
}
