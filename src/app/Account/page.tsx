"use client";

import React from "react";
import { PageContainer } from "@/app/_components/_sharedcomponents/PageContainer/PageContainer";
import { Card, CardContent } from "@/app/_components/ui/card";
import { AccountPage } from "@/app/_components/Account/AccountPage";

export default function AccountRoute() {
    return (
        <PageContainer>
            <Card className="w-full">
                <CardContent className="p-6">
                    <AccountPage />
                </CardContent>
            </Card>
        </PageContainer>
    );
}
