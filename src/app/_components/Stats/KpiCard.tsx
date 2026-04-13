import React from "react";
import { Card, CardContent } from "@/app/_components/ui/card";

interface KpiCardProps {
    icon?: React.ReactNode;
    label: string;
    value: string | number;
    sub?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({ icon, label, value, sub }) => (
    <Card className="flex-1 min-w-[calc(50%-0.375rem)] sm:min-w-[120px] md:min-w-[140px]">
        <CardContent className="pt-5 pb-4 px-4 flex flex-col gap-1">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
                {icon && <span className="w-4 h-4">{icon}</span>}
                <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
            </div>
            <div className="text-2xl font-bold text-foreground leading-none">{value}</div>
            {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
        </CardContent>
    </Card>
);
