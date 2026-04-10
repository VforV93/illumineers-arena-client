import React from "react";

interface PlayDrawBarProps {
    label: string;
    /** Fraction 0-1 from aggregateContextStats */
    rate: number | null;
    colorClass: string;
}

export const PlayDrawBar: React.FC<PlayDrawBarProps> = ({ label, rate, colorClass }) => {
    const pct = rate != null ? Math.min(100, Math.max(0, rate * 100)) : 0;
    const display = rate != null ? `${pct.toFixed(1)}%` : "—";
    return (
        <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-20 shrink-0">{label}</span>
            <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all ${colorClass}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className="text-xs font-semibold text-foreground w-12 text-right">{display}</span>
        </div>
    );
};
